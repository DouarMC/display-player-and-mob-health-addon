import { system } from "@minecraft/server";
import { BlockCustomComponentRegistration } from "./BlockCustomComponentRegistration";
import { ItemCustomComponentRegistration } from "./ItemCustomComponentRegistration";
import { CustomCommandRegistration } from "./CustomCommandRegistration";
import { CustomCommandEnumRegistration } from "./CustomCommandEnumRegistration";

export class RegistryManager {
    private static customCommands: CustomCommandRegistration[] = [];
    private static customBlockComponents: BlockCustomComponentRegistration[] = [];
    private static customItemComponents: ItemCustomComponentRegistration[] = [];
    private static customCommandEnums: CustomCommandEnumRegistration[] = [];

    /**
     * Initialise tous les custom components et commandes enregistrés en les injectant dans les registres Minecraft au moment opportun
     */
    public static init(): void {
        system.beforeEvents.startup.subscribe(eventData => {
            // Enregistrement des Enums (pour les arguments des commandes)
            this.customCommandEnums.forEach(e => 
                eventData.customCommandRegistry.registerEnum(e.id, e.values)
            );
            
            // Enregistrement de la logique des Commandes
            this.customCommands.forEach(c => 
                eventData.customCommandRegistry.registerCommand(c.command, c.handler)
            );

            // Enregistrement des Composants de Blocs (on_interact, etc.)
            this.customBlockComponents.forEach(b => 
                eventData.blockComponentRegistry.registerCustomComponent(b.componentId, b.customComponent)
            );

            // Enregistrement des Composants d'Items (on_use, etc.)
            this.customItemComponents.forEach(i => 
                eventData.itemComponentRegistry.registerCustomComponent(i.componentId, i.customComponent)
            );
            
            console.warn(`[Registry] Logic Engine initialisé.`);
        });
    }

    // Méthodes d'enregistrement avec noms explicites
    public static registerCommand(command: CustomCommandRegistration) { 
        this.customCommands.push(command); 
    }
    public static registerBlockComponent(component: BlockCustomComponentRegistration) { 
        this.customBlockComponents.push(component); 
    }
    public static registerItemComponent(component: ItemCustomComponentRegistration) { 
        this.customItemComponents.push(component); 
    }
    public static registerCommandEnum(commandEnum: CustomCommandEnumRegistration) { 
        this.customCommandEnums.push(commandEnum); 
    }
}