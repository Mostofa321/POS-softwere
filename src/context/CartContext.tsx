import React, {
    createContext,
    useReducer,
    useContext,
    useEffect,
} from 'react';
import type { ReactNode } from 'react';
import type { ProductItem } from '../types';

type Discount = { type: 'percent' | 'fixed'; value: number };

export type CartItem = {
    key: string;
    productName: string;
    size?: string | null;
    discountPrice: number;
    sellPrice: number;
    price: number;
    color: string | null;
    stock: number;
    quantity: number;
    skus: string[];
};

type CartState = {
    items: CartItem[];
    vatPercent: number;
    discount: Discount;
};

type Action =
    | { type: 'ADD_PRODUCT'; product: ProductItem }
    | { type: 'REMOVE_SKU'; key: string; sku: string }
    | { type: 'REMOVE_CARD'; key: string }
    | { type: 'SET_VAT'; vatPercent: number }
    | { type: 'SET_DISCOUNT'; discount: Discount }
    | { type: 'LOAD_STATE'; state: CartState }
    | { type: 'UPDATE_CARD_PRICE'; key: string; price: number }
    | { type: 'CLEAR_CART' };


const initialState: CartState = {
    items: [],
    vatPercent: 0,
    discount: { type: 'fixed', value: 0 },
};

const CartContext = createContext<
    { state: CartState; dispatch: React.Dispatch<Action> } | undefined
>(undefined);

function makeKey(p: ProductItem) {
    return `${p.productName}__${p.discountPrice}__${p.size ?? 'nosize'}`;
}

function reducer(state: CartState, action: Action): CartState {
    switch (action.type) {
        case 'ADD_PRODUCT': {
            const p = action.product;
            const key = makeKey(p);
            const existing = state.items.find((i) => i.key === key);
            if (existing) {
                // avoid adding same SKU twice
                if (existing.skus.includes(p.sku)) return state;
                return {
                    ...state,
                    items: state.items.map((i) =>
                        i.key === key
                            ? { ...i, skus: [...i.skus, p.sku], quantity: i.quantity + 1 }
                            : i
                    ),
                };
            } else {
                const newItem: CartItem = {
                    key,
                    productName: p.productName,
                    size: p.size,
                    discountPrice: p.discountPrice,
                    sellPrice: p.sellPrice,
                    price: p.price,
                    color: p.color ?? null,
                    stock: p.stock ?? 0,
                    quantity: 1,
                    skus: [p.sku],
                };
                return { ...state, items: [...state.items, newItem] };
            }
        }

        case 'REMOVE_SKU': {
            const { key, sku } = action;
            const items = state.items
                .map((i) => {
                    if (i.key !== key) return i;
                    const skus = i.skus.filter((s) => s !== sku);
                    return { ...i, skus, quantity: skus.length };
                })
                .filter((i) => i.quantity > 0); // if no SKUs left, remove card
            return { ...state, items };
        }

        case 'UPDATE_CARD_PRICE': {
            return {
                ...state,
                items: state.items.map(i =>
                    i.key === action.key ? { ...i, discountPrice: action.price } : i
                ),
            };
        }

        case 'REMOVE_CARD': {
            return { ...state, items: state.items.filter((i) => i.key !== action.key) };
        }

        case 'SET_VAT':
            return { ...state, vatPercent: action.vatPercent };

        case 'SET_DISCOUNT':
            return { ...state, discount: action.discount };

        case 'LOAD_STATE':
            return action.state;
        case 'CLEAR_CART':
            return { ...state, items: [], vatPercent: 0, discount: { type: 'fixed', value: 0 } };

        default:
            return state;
    }
}

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(reducer, initialState, (init) => {
        try {
            const raw = localStorage.getItem('pos_cart_draft');
            return raw ? (JSON.parse(raw) as CartState) : init;
        } catch {
            return init;
        }
    });

    // persist drafts automatically (useful for "draft" feature)
    useEffect(() => {
        localStorage.setItem('pos_cart_draft', JSON.stringify(state));
    }, [state]);

    return (
        <CartContext.Provider value={{ state, dispatch }}>
            {children}
        </CartContext.Provider>
    );
};

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart must be used within CartProvider');
    const { state, dispatch } = ctx;

    const addProduct = (p: ProductItem) => dispatch({ type: 'ADD_PRODUCT', product: p });
    const removeSku = (key: string, sku: string) =>
        dispatch({ type: 'REMOVE_SKU', key, sku });
    const removeCard = (key: string) => dispatch({ type: 'REMOVE_CARD', key });
    const setVat = (vatPercent: number) => dispatch({ type: 'SET_VAT', vatPercent });
    const setDiscount = (discount: Discount) =>
        dispatch({ type: 'SET_DISCOUNT', discount });
    const loadState = (s: CartState) => dispatch({ type: 'LOAD_STATE', state: s });

    // derived totals
    const subtotal = state.items.reduce(
        (acc, it) => acc + it.discountPrice * it.quantity,
        0
    );
    const vatAmount = subtotal * (state.vatPercent / 100);
    const discountAmount =
        state.discount.type === 'percent'
            ? subtotal * (state.discount.value / 100)
            : state.discount.value;
    const total = subtotal + vatAmount - discountAmount;

    const saveDraftAs = (name: string) => {
        const drafts = JSON.parse(localStorage.getItem('pos_cart_drafts') || '{}');
        drafts[name] = state;
        localStorage.setItem('pos_cart_drafts', JSON.stringify(drafts));
    };

    const loadDraftByName = (name: string) => {
        const drafts = JSON.parse(localStorage.getItem('pos_cart_drafts') || '{}');
        if (drafts[name]) {
            loadState(drafts[name]);
        }
    };

    const deleteDraftByName = (name: string) => {
        const drafts = JSON.parse(localStorage.getItem('pos_cart_drafts') || '{}');
        delete drafts[name];
        localStorage.setItem('pos_cart_drafts', JSON.stringify(drafts));
    };

    const listDrafts = (): string[] => {
        return Object.keys(JSON.parse(localStorage.getItem('pos_cart_drafts') || '{}'));
    };

    const updateCardPrice = (key: string, price: number) =>
        dispatch({ type: 'UPDATE_CARD_PRICE', key, price });

    const clearCart = () => dispatch({ type: 'CLEAR_CART' });



    return {
        state,
        addProduct,
        removeSku,
        removeCard,
        setVat,
        setDiscount,
        loadState,
        subtotal,
        vatAmount,
        discountAmount,
        total,
        saveDraftAs,
        loadDraftByName,
        deleteDraftByName,
        listDrafts,
        updateCardPrice,
        clearCart,
    };
}
