type Classe = string | false | null | undefined;

export const juntarClasses = (...classes: Classe[]) => classes.filter(Boolean).join(' ');
