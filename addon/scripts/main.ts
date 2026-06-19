import { world } from "@minecraft/server";
import { RegistryManager } from "./lib/core/RegistryManager";
import { BaseSystem } from "./lib/core/BaseSystem";
import { HealthDisplaySystem } from "./display_player_and_mob_health/systems/HealthDisplaySystem";
import { DisplayHealthCommand } from "./registries/customCommands/DisplayHealth";

/**
 * La classe ScriptApi est le point d'entrée principal de l'addon, elle gère l'initialisation de tous les systèmes de gameplay et fournit une méthode .get() pour accéder facilement à ces systèmes depuis n'importe quelle partie du code de l'addon.
 */
export class ScriptApi {
    /**
     * Le namespace de l'addon, utilisé pour éviter les conflits avec d'autres addons et pour organiser les ressources
     */
    public static readonly NAMESPACE = "douarmc_display_player_and_mob_health";

    /**
     * La liste de tous les systèmes enregistrés, accessible via la méthode .get() pour une utilisation facile dans tout le code de l'addon
     * On utilise une Map pour que le .get() soit instantané (RAM optimisée) et pour éviter les problèmes de références circulaires entre les systèmes
     */
    private static registeredSystems = new Map<string, BaseSystem>();

    /**
     * La liste de tous les systèmes à charger au démarrage de l'addon.
     */
    private static systemsToLoad: BaseSystem[] = [
        // Ajoute tes futurs systèmes ici
        new HealthDisplaySystem()
    ];

    /**
     * Méthode privée pour charger et activer tous les systèmes de gameplay définis dans systemsToLoad.
     */
    private static loadSystems(): void {
        for (const system of this.systemsToLoad) {
            const name = system.constructor.name;
            this.registeredSystems.set(name, system);
            system.enable();
        }
    }

    /**
     * La méthode d'initialisation de l'addon, qui prépare les registres Minecraft, lance l'initialisation native et démarre tous les systèmes de gameplay
     */
    public static initialize(): void {
        // On prépare les registres Minecraft
        RegistryManager.registerCommand(new DisplayHealthCommand());

        // On lance l'initialisation native
        RegistryManager.init();

        // On lance nos systèmes de gameplay
        world.afterEvents.worldLoad.subscribe(() => {
            console.warn("§a[ScriptApi] Monde chargé, initialisation des systèmes de gameplay...");
            this.loadSystems();
        });
    }

    /**
     * Permet d'obtenir une instance d'un système enregistré à partir de sa classe, pour accéder à ses méthodes et propriétés depuis n'importe quelle partie du code de l'addon
     * 
     * @param systemClass La classe du système que l'on veut obtenir (ex: EconomySystem)
     * @returns L'instance du système demandé, ou une erreur si le système n'est pas enregistré
     * 
     * @throws Error Si le système demandé n'est pas enregistré dans registeredSystems
     */
    public static get<T extends BaseSystem>(systemClass: new (...args: any[]) => T): T {
        const instance = this.registeredSystems.get(systemClass.name);
        if (! instance) {
            throw new Error(`[ScriptApi] Le système ${systemClass.name} n'est pas enregistré !`);
        }
        return instance as T;
    }
}

ScriptApi.initialize();