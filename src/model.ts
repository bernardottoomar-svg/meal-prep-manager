export type Section = 'recipes' | 'freezer' | 'plan' | 'measurements' | 'prep';
export type Slot = 'Colazione' | 'Spuntino mattutino' | 'Pranzo' | 'Spuntino pomeridiano' | 'Cena';
export type RecipeFamily = 'main' | 'breakfast';
export type Source = 'freezer' | 'fresh' | 'free';
export interface Recipe {
    id: string;
    version: number;
    name: string;
    category: string;
    family?: RecipeFamily;
    portionLabel?: string;
    basePortions: number;
    macros: {
        kcal: number | null;
        protein: number | null;
        carbs: number | null;
        fat: number | null;
    };
    archived: boolean;
    procedure: string[];
    storage: string;
    reheat: string;
    photo?: string;
    rating?: number;
    notes?: string;
}
export interface Ingredient {
    id: string;
    name: string;
    department: string;
}
export interface RecipeIngredient {
    id: string;
    recipeId: string;
    recipeVersion: number;
    ingredientId: string;
    quantity: number | null;
    quantityMax?: number;
    unit: string;
    optional: boolean;
    note?: string;
}
export interface Batch {
    id: string;
    recipeId: string;
    recipeVersion: number;
    preparedOn: string;
}
export interface Movement {
    id: string;
    batchId: string;
    quantity: number;
    reason: string;
    createdAt: string;
    operationId: string;
    reverses?: string;
}
export interface Meal {
    id: string;
    date: string;
    slot: Slot;
    recipeId?: string;
    recipeVersion?: number;
    portions: number;
    source: Source;
    state: 'planned' | 'consumed';
    notes?: string;
    movementId?: string;
    movementIds?: string[];
    revision?: number;
    consumedAt?: string;
    actualRecipeVersion?: number;
}
export interface PrepSession {
    id: string;
    date: string;
    state: 'planned' | 'cooking' | 'completed' | 'cancelled';
}
export interface PrepItem {
    id: string;
    sessionId: string;
    recipeId: string;
    recipeVersion: number;
    planned: number;
    preparedOn?: string;
    produced?: number;
    frozen?: number;
    state: 'planned' | 'completed' | 'cancelled';
}
export interface ShoppingList {
    id: string;
    sessionId: string;
    items: {
        key?: string;
        manual?: boolean;
        changed?: boolean;
        optional?: boolean;
        ingredientId?: string;
        name: string;
        unit: string;
        quantity: number | null;
        quantityMax?: number;
        excluded: boolean;
        checked: boolean;
    }[];
}
export interface Measurement {
    id: string;
    date: string;
    values: Partial<Record<'weight' | 'chest' | 'waist' | 'abdomen' | 'hips' | 'bicepsLeft' | 'bicepsRight' | 'thighLeft' | 'thighRight' | 'calfLeft' | 'calfRight' | 'bodyFat', number>>;
    notes?: string;
}
export interface Settings {
    id: 'preferences';
    theme: 'dark';
    schemaVersion: 1;
    excludedIngredients: string[];
}

