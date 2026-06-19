import { CustomCommand, CustomCommandOrigin, CustomCommandResult } from "@minecraft/server";

/**
 * CustomCommandRegistration est une classe abstraite qui représente une inscription de commande personnalisée. Elle contient la commande personnalisée à enregistrer et la fonction qui sera appelée lorsque la commande est exécutée. Les classes dérivées de CustomCommandRegistration peuvent être utilisées pour enregistrer des commandes personnalisées spécifiques dans le jeu, en définissant la logique d'exécution de la commande via la fonction handler.
 */
export abstract class CustomCommandRegistration {
    /**
     * La commande personnalisée à enregistrer
     */
    readonly command: CustomCommand;

    /**
     * La fonction qui sera appelée lorsque la commande est exécutée
     * @param origin L'origine de la commande
     * @param args Les arguments passés à la commande
     * @returns 
     */
    handler: (origin: CustomCommandOrigin, ...args: any[]) => CustomCommandResult | undefined;

    /**
     * Constructeur de la classe CustomCommandRegistration. Il prend en paramètre la commande personnalisée à enregistrer et la fonction qui sera appelée lorsque la commande est exécutée, et les assigne aux propriétés correspondantes de la classe.
     * @param command 
     * @param handler 
     */
    public constructor(command: CustomCommand, handler: (origin: CustomCommandOrigin, ...args: any[]) => CustomCommandResult | undefined) {
        this.command = command;
        this.handler = handler;
    }
}