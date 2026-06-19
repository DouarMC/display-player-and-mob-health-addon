import { Player, Entity, ContainerSlot, ItemStack, World, InvalidEntityError } from "@minecraft/server";
import { ArgumentOutOfBoundsError } from "@minecraft/common";
import { ScriptApi } from "../../main";

export type DatabaseTarget = Player | Entity | ContainerSlot | ItemStack | World;

/**
 * Database est une classe utilitaire qui fournit des méthodes statiques pour stocker et récupérer des données associées à différents types de cibles dans le jeu, telles que les joueurs, les entités, les emplacements de conteneurs, les stacks d'items et le monde lui-même. Les données sont stockées en utilisant les propriétés dynamiques de ces cibles, avec un préfixe de namespace pour éviter les conflits avec d'autres addons. La classe gère également la sérialisation et la désérialisation des objets complexes en JSON, ainsi que la suppression des données lorsque la valeur est définie sur undefined.
 */
export class DatabaseService {
    /**
     * Ajoute le namespace pour isoler les données de l'addon
     */
    private static getFullKey(key: string): string {
        return `${ScriptApi.NAMESPACE}:${key}`;
    }

    /**
     * Sauvegarde une donnée (Primitif ou Objet complexe)
     * @param target La cible sur laquelle stocker la donnée (Player, Entity, ContainerSlot, ItemStack ou World)
     * @param key La clé d'identification de la donnée à stocker (sans le namespace, qui est ajouté automatiquement)
     * @param value La valeur à stocker, qui peut être un type primitif (string, number, boolean) ou un objet complexe (qui sera automatiquement sérialisé en JSON). Si la valeur est undefined, la propriété correspondante sera supprimée de la cible.
     * @return true si la sauvegarde a réussi, false sinon (par exemple si la taille de la donnée dépasse les limites autorisées ou si l'entité cible est invalide)
     */
    public static set(target: DatabaseTarget, key: string, value: any): boolean {
        const fullKey = this.getFullKey(key);
        
        // Si la valeur est undefined, on supprime la propriété
        if (value === undefined) {
            target.setDynamicProperty(fullKey, undefined);
            return true;
        }

        // Si c'est un objet, on le transforme en JSON automatiquement
        const dataToSave = (typeof value === 'object')
            ? JSON.stringify(value)
            : value;

        try {
            target.setDynamicProperty(fullKey, dataToSave);
            return true;
        } catch (error) {
            if (error instanceof Error) {
                console.error(`[Database] Erreur lors de la sauvegarde de la donnée pour ${fullKey} : ${error.message}`);
            }

            if (error instanceof ArgumentOutOfBoundsError) {
                if (error.value !== undefined && error.maxValue !== undefined) {
                    if (error.value > error.maxValue) {
                        console.error(`[Database] La donnée pour ${fullKey} dépasse la limite de taille autorisée (${error.value} > ${error.maxValue}).`);
                    } else {
                        console.error(`[Database] Erreur de stockage pour ${fullKey} : ${error.message}`);
                    }
                } else {
                    console.error(`[Database] Erreur de stockage pour ${fullKey} : ${error.message}`);
                }
            } else if (error instanceof InvalidEntityError) {
                console.error(`[Database] L'entité de type ${error.type} avec l'ID ${error.id} est invalide. Impossible de stocker la donnée pour ${fullKey}.`);
            }

            return false;
        }
    }

    /**
     * Récupère une donnée avec typage automatique
     * @param target La cible depuis laquelle récupérer la donnée (Player, Entity, ContainerSlot, ItemStack ou World)
     * @param key La clé d'identification de la donnée à récupérer (sans le namespace, qui est ajouté automatiquement)
     * @returns La valeur récupérée, qui peut être de n'importe quel type. Si la donnée n'existe pas, retourne undefined. Si la donnée est une string qui peut être parsée en JSON, elle sera automatiquement convertie en objet.
     */
    public static get<T>(target: DatabaseTarget, key: string): T | undefined {
        const fullKey = this.getFullKey(key);
        try {
            const data = target.getDynamicProperty(fullKey);

            if (data === undefined) {
                return undefined;
            }

            if (typeof data === 'string') {
                try {
                    return JSON.parse(data) as T;
                } catch {
                    return data as unknown as T;
                }
            }

            return data as unknown as T;
        } catch (error) {
            if (error instanceof Error) {
                console.error(`[Database] Erreur lors de la récupération de la donnée pour ${fullKey} : ${error.message}`);
            }

            if (error instanceof InvalidEntityError) {
                console.error(`[Database] L'entité de type ${error.type} avec l'ID ${error.id} est invalide. Impossible de récupérer la donnée pour ${fullKey}.`);
                return undefined;
            }
        }
    }
}