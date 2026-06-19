/**
 * CustomCommandRegistration est une classe abstraite qui représente une inscription de commande personnalisée. Elle contient la commande personnalisée à enregistrer et la fonction qui sera appelée lorsque la commande est exécutée. Les classes dérivées de CustomCommandRegistration peuvent être utilisées pour enregistrer des commandes personnalisées spécifiques dans le jeu, en définissant la logique d'exécution de la commande via la fonction handler.
 */
export class CustomCommandRegistration {
    /**
     * Constructeur de la classe CustomCommandRegistration. Il prend en paramètre la commande personnalisée à enregistrer et la fonction qui sera appelée lorsque la commande est exécutée, et les assigne aux propriétés correspondantes de la classe.
     * @param command
     * @param handler
     */
    constructor(command, handler) {
        this.command = command;
        this.handler = handler;
    }
}
