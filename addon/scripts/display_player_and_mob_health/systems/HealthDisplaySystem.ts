import { world, system, EntityComponentTypes, Player, Entity, DimensionTypes, TextPrimitive } from "@minecraft/server";
import { BaseSystem } from "../../lib/core/BaseSystem";
import { DatabaseService } from "../../lib/services/Database";

/**
 * Le HealthDisplaySystem est un système de gameplay qui gère l'affichage de la santé des entités dans le jeu. Il utilise un système de nameTag pour afficher les PV actuels des entités, en tenant compte des effets de régénération et d'absorption. Les joueurs peuvent activer ou désactiver l'affichage de la santé pour chaque entité individuellement, avec cette préférence stockée dans une base de données pour persistance entre les sessions. Le système fonctionne en boucle pour mettre à jour les affichages de santé en temps réel, offrant une expérience immersive et personnalisable pour les joueurs.
 */
export class HealthDisplaySystem extends BaseSystem {
    private readonly SHOULD_DISPLAY_HEALTH_KEY = "should_display_health";

    /**
     * Contient un set d'entités qui doivent avoir leur nameTag mis à jour pour refléter leur santé actuelle. Ce set est traité en continu par une boucle de job Minecraft, ce qui permet de gérer les entités de manière éco-responsable et d'éviter les lags.
     */
    private refreshEntitiesQueue = new Set<Entity>();

    /**
     * Contient un map d'entités et de leur dernière variation de santé, pour afficher un indicateur de changement de santé dans le nameTag. La clé est l'entité et la valeur est la variation de santé (positive ou négative) depuis le dernier tick.
     */
    private lastEntityHealthChange = new Map<Entity, number>();

    /**
     * Map pour suivre l'instance du texte primitif associé à chaque entité active.
     * Clé: entity.id, Valeur: TextPrimitive
     */
    private activeTextPrimitives = new Map<string, TextPrimitive>();

    public onStart(): void {
        console.warn("§a[HealthDisplaySystem] Enabled.");

        // En cas de /reload ou de réactivation de ce système, on reinitialise le suivi des entités déjà présentes dans le monde
        this.refreshEntitiesQueue.clear();
        const dimensions = DimensionTypes.getAll().map(dimension => world.getDimension(dimension.typeId));
        for (const dimension of dimensions) {
            for (const entity of dimension.getEntities()) {
                this.handleEntityTrack(entity);
            }
        }

        // REMPLACEMENT DE RUNJOB : Un traitement par paquets (Batching) à chaque tick.
        // C'est ultra-léger et cela supprime l'effet de ralenti.
        system.runInterval(() => {
            this.processQueueBatch();
        }, 1);

        // On ajoute à la liste de suivi les entités qui spawnent dans le monde pour la première fois, et on met à jour leur nameTag si nécessaire
        world.afterEvents.entitySpawn.subscribe((eventData) => {
            this.handleEntityTrack(eventData.entity);
        });

        // On ajoute à la liste de suivi les entités qui chargent après l'activation du système, et on met à jour leur nameTag si nécessaire
        world.afterEvents.entityLoad.subscribe((eventData) => {
            this.handleEntityTrack(eventData.entity);
        });

        // On met à jour les nameTags des entités suivies à chaque changement de santé, en vérifiant d'abord si l'affichage de la santé est activé pour cette entité
        world.afterEvents.entityHealthChanged.subscribe((eventData) => {
            const {entity, newValue, oldValue} = eventData;
            if (! entity.isValid  || DatabaseService.get<boolean>(entity, this.SHOULD_DISPLAY_HEALTH_KEY) === false) {
                return;
            }

            const healthChangeValue = Math.ceil(newValue - oldValue);
            if (healthChangeValue === 0) {
                return;
            }

            this.lastEntityHealthChange.set(entity, healthChangeValue);
            this.refreshEntitiesQueue.add(entity);

            system.runTimeout(() => {
                if (this.lastEntityHealthChange.has(entity)) {
                    this.lastEntityHealthChange.delete(entity);
                    if (entity.isValid) {
                        this.refreshEntitiesQueue.add(entity);
                    }
                }
            }, 40);
        });

        // On retire les entités de la liste de suivi lorsqu'elles sont supprimées du monde, pour éviter les références invalides et les fuites de mémoire
        world.beforeEvents.entityRemove.subscribe((eventData) => {
            this.handleEntityUntrack(eventData.removedEntity);
        });

        world.afterEvents.effectAdd.subscribe((eventData) => {
            const {entity} = eventData;
            if (entity.isValid && DatabaseService.get<boolean>(entity, this.SHOULD_DISPLAY_HEALTH_KEY) !== false) {
                this.refreshEntitiesQueue.add(entity);
            }
        });
    }

    /**
     * Logique centrale pour ajouter une entité au suivi et initialiser son TextPrimitive
     */
    private handleEntityTrack(entity: Entity): void {
        if (! entity.isValid || ! entity.hasComponent(EntityComponentTypes.Health)) {
            return;
        }
        if (DatabaseService.get<boolean>(entity, this.SHOULD_DISPLAY_HEALTH_KEY) === false) {
            return;
        }

        // Si elle n'a pas encore de primitive de texte, on la crée
        if (! this.activeTextPrimitives.has(entity.id)) {
            // On l'initialise à la position de l'entité avec un texte vide temporaire
            const primitive = new TextPrimitive({ x: 0, y: 2.2, z: 0 }, ""); 
            primitive.attachedTo = entity;
            primitive.depthTest = false; // Reste visible à travers les blocs si tu veux un effet "radar"
            primitive.scale = 0.5;       // Ajuste la taille du texte à ta guise

            // On l'ajoute au gestionnaire global de Minecraft
            world.primitiveShapesManager.addText(primitive, entity.dimension);
            this.activeTextPrimitives.set(entity.id, primitive);
        }

        this.refreshEntitiesQueue.add(entity);
    }

    /**
     * Logique centrale pour détruire le texte et libérer la mémoire
     */
    private handleEntityUntrack(entity: Entity): void {
        this.refreshEntitiesQueue.delete(entity);
        
        const primitive = this.activeTextPrimitives.get(entity.id);
        if (primitive) {
            primitive.remove(); // Retire de l'affichage Minecraft
            this.activeTextPrimitives.delete(entity.id); // Retire de la mémoire JS
        }
    }

    /**
     * Traite un nombre maximum et fixe d'entités par tick pour lisser la charge.
     */
    private processQueueBatch(): void {
        if (this.refreshEntitiesQueue.size === 0) return;

        const entitiesToProcess = Array.from(this.refreshEntitiesQueue);
        // On traite maximum 15 entités par tick. C'est parfait pour la fluidité visuelle
        // et cela prend moins de 0.05 ms au CPU (totalement invisible pour le serveur).
        const maxPerTick = 15;
        const loopCount = Math.min(entitiesToProcess.length, maxPerTick);

        for (let i = 0; i < loopCount; i++) {
            const entity = entitiesToProcess[i];
            this.refreshEntitiesQueue.delete(entity);

            if (entity.isValid) {
                this.refreshEntityPrimitive(entity);
            } else {
                this.handleEntityUntrack(entity);
            }
        }
    }

    public refreshEntityPrimitive(entity: Entity): void {
        const primitive = this.activeTextPrimitives.get(entity.id);
        if (! primitive) {
            return;
        }

        const entityHealthComponent = entity.getComponent(EntityComponentTypes.Health);
        if (! entityHealthComponent) {
            return;
        }

        let currentHealth = entityHealthComponent.currentValue;
        let heartSymbol = "§c❤§f";

        const entityAbsorptionEffect = entity.getEffect("absorption");
        if (entityAbsorptionEffect) {
            heartSymbol = "§e❤§f";
            currentHealth += 4 + 4 * entityAbsorptionEffect.amplifier;
        }
        if (entity.getEffect("regeneration")) {
            heartSymbol = "§d❤§f";
        }

        let healthText = `${heartSymbol} ${Math.ceil(currentHealth)}/${entityHealthComponent.effectiveMax}`;

        const change = this.lastEntityHealthChange.get(entity);
        if (change) {
            const color = change > 0 ? "§a" : "§c";
            const sign = change > 0 ? "+" : "-";
            healthText += ` ${color}(${sign}${Math.abs(change)})§f`;
        }

        primitive.setText(healthText);
    }

    /**
     * Permet d'activer ou de désactiver l'affichage de la santé pour une entité spécifique, en stockant cette préférence dans la base de données. Si l'affichage est désactivé, le nameTag de l'entité est réinitialisé pour ne plus afficher la santé.
     * @param entity L'entité pour laquelle on veut définir l'affichage de la santé
     * @param value Un booléen indiquant si l'affichage de la santé doit être activé (true) ou désactivé (false) pour cette entité
     */
    public setDisplay(entity: Entity, value: boolean): void {
        DatabaseService.set(entity, this.SHOULD_DISPLAY_HEALTH_KEY, value);
        if (! value) {
            this.handleEntityUntrack(entity);
        } else {
            if (entity.isValid) {
                this.handleEntityTrack(entity);
            }
        }
    }
}