import { system } from "@minecraft/server";
export class RegistryManager {
    /**
     * Initialise tous les custom components et commandes enregistrés en les injectant dans les registres Minecraft au moment opportun
     */
    static init() {
        system.beforeEvents.startup.subscribe(eventData => {
            // Enregistrement des Enums (pour les arguments des commandes)
            this.customCommandEnums.forEach(e => eventData.customCommandRegistry.registerEnum(e.id, e.values));
            // Enregistrement de la logique des Commandes
            this.customCommands.forEach(c => eventData.customCommandRegistry.registerCommand(c.command, c.handler));
            // Enregistrement des Composants de Blocs (on_interact, etc.)
            this.customBlockComponents.forEach(b => eventData.blockComponentRegistry.registerCustomComponent(b.componentId, b.customComponent));
            // Enregistrement des Composants d'Items (on_use, etc.)
            this.customItemComponents.forEach(i => eventData.itemComponentRegistry.registerCustomComponent(i.componentId, i.customComponent));
            console.warn(`[Registry] Logic Engine initialisé.`);
        });
    }
    // Méthodes d'enregistrement avec noms explicites
    static registerCommand(command) {
        this.customCommands.push(command);
    }
    static registerBlockComponent(component) {
        this.customBlockComponents.push(component);
    }
    static registerItemComponent(component) {
        this.customItemComponents.push(component);
    }
    static registerCommandEnum(commandEnum) {
        this.customCommandEnums.push(commandEnum);
    }
}
RegistryManager.customCommands = [];
RegistryManager.customBlockComponents = [];
RegistryManager.customItemComponents = [];
RegistryManager.customCommandEnums = [];
