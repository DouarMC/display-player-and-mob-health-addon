import { ItemCustomComponent } from "@minecraft/server";

/**
 * ItemCustomComponentRegistration est une classe abstraite qui représente une inscription de composant personnalisé pour les objets. Elle contient l'ID du composant personnalisé et le composant lui-même, qui doit être une instance de ItemCustomComponent. Les classes dérivées de ItemCustomComponentRegistration peuvent être utilisées pour enregistrer des composants personnalisés spécifiques à des objets dans le jeu.
 */
export abstract class ItemCustomComponentRegistration {
    /**
     * L'ID du composant personnalisé à enregistrer
     */
    readonly componentId: string;

    /**
     * Le composant personnalisé à enregistrer
     */
    readonly customComponent: ItemCustomComponent;

    /**
     * Constructeur de la classe ItemCustomComponentRegistration. Il prend en paramètre l'ID du composant personnalisé et le composant lui-même, et les assigne aux propriétés correspondantes de la classe.
     * @param componentId L'ID du composant personnalisé à enregistrer
     * @param customComponent Le composant personnalisé à enregistrer, qui doit être une instance de ItemCustomComponent
     */
    public constructor(componentId: string, customComponent: ItemCustomComponent) {
        this.componentId = componentId;
        this.customComponent = customComponent;
    }
}