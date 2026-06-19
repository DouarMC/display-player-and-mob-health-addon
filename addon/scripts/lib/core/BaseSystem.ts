/**
 * BaseSystem est une classe abstraite qui sert de base pour tous les systèmes logiques de l'extension. Elle définit une structure commune pour les systèmes, avec une méthode onStart à implémenter et une méthode shutdown pour désactiver le système.
 * 
 * Un système peut être n'importe quelle fonctionnalité ou module de l'extension qui nécessite une logique spécifique, comme la gestion d'événements, l'interaction avec les entités, la manipulation de blocs, etc. En héritant de BaseSystem, les développeurs peuvent créer des systèmes modulaires et organisés, tout en bénéficiant d'une structure commune pour l'initialisation et la désactivation.
 */
export abstract class BaseSystem {
    /**
     * Indique si le système est actif ou non. Les systèmes peuvent utiliser cette propriété pour vérifier s'ils doivent continuer à fonctionner ou s'ils ont été désactivés via la méthode shutdown.
     */
    protected _isActive: boolean = false;

    /**
     * Methode pour activer le système, en mettant la propriété _isActive à true et en appelant la méthode onStart pour démarrer le système. C'est cette méthode qui doit être appelée lors de l'initialisation des systèmes dans main.ts, afin de garantir que la logique d'initialisation définie dans onStart est correctement exécutée.
     */
    public enable(): void {
        this._isActive = true;
        this.onStart();
    }

    /**
     * Méthode abstraite à implémenter dans les classes qui héritent de BaseSystem, contenant la logique d'initialisation du système. C'est dans cette méthode que les systèmes doivent définir leurs listeners d'événements, leurs intervals, ou toute autre logique qui doit être exécutée au démarrage du système.
     */
    protected abstract onStart(): void;

    /**
     * Désactive le système, en rendant la propriété _isActive à false. (Utile pour les systèmes qui ont des listeners ou des intervals à nettoyer)
     */
    public shutdown(): void {
        this._isActive = false;
    }
}