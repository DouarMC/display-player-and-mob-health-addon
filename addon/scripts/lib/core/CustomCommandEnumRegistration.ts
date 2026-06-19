/**
 * CustomCommandEnumRegistration est une classe abstraite qui représente une inscription d'énumération personnalisée pour les commandes. Elle contient l'ID de l'énumération personnalisée et les valeurs de l'énumération, qui sont des chaînes de caractères. Les classes dérivées de CustomCommandEnumRegistration peuvent être utilisées pour enregistrer des énumérations personnalisées spécifiques aux commandes dans le jeu.
 */
export abstract class CustomCommandEnumRegistration {
    /**
     * L'ID de l'énumération personnalisée à enregistrer
     */
    readonly id: string;

    /**
     * Les valeurs de l'énumération personnalisée à enregistrer
     */
    readonly values: string[];

    /**
     * Constructeur de la classe CustomCommandEnumRegistration. Il prend en paramètre l'ID de l'énumération personnalisée et les valeurs de l'énumération, et les assigne aux propriétés correspondantes de la classe.
     * @param id L'ID de l'énumération personnalisée à enregistrer
     * @param values Les valeurs de l'énumération personnalisée à enregistrer, qui sont des chaînes de caractères
     */
    public constructor(id: string, values: string[]) {
        this.id = id;
        this.values = values;
    }
}