import { BlockCustomComponent } from "@minecraft/server";

/**
 * BlockCustomComponentRegistration est une classe abstraite qui représente une inscription de composant personnalisé pour les blocs. Elle contient l'ID du composant personnalisé et le composant lui-même, qui doit être une instance de BlockCustomComponent. Les classes dérivées de BlockCustomComponentRegistration peuvent être utilisées pour enregistrer des composants personnalisés spécifiques à des blocs dans le jeu.
 */
export abstract class BlockCustomComponentRegistration {
    /**
     * L'ID du composant personnalisé à enregistrer
     */
    readonly componentId: string;

    /**
     * Le composant personnalisé à enregistrer
     */
    readonly customComponent: BlockCustomComponent;

    /**
     * Constructeur de la classe BlockCustomComponentRegistration. Il prend en paramètre l'ID du composant personnalisé et le composant lui-même, et les assigne aux propriétés correspondantes de la classe.
     * @param componentId L'ID du composant personnalisé à enregistrer 
     * @param customComponent Le composant personnalisé à enregistrer, qui doit être une instance de BlockCustomComponent
     */
    public constructor(componentId: string, customComponent: BlockCustomComponent) {
        this.componentId = componentId;
        this.customComponent = customComponent;
    }
}