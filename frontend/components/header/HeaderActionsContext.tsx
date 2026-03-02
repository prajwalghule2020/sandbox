"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

interface HeaderActionsContextType {
    actions: ReactNode | null;
    setActions: (actions: ReactNode | null) => void;
}

const HeaderActionsContext = createContext<HeaderActionsContextType>({
    actions: null,
    setActions: () => { },
});

export function HeaderActionsProvider({ children }: { children: ReactNode }) {
    const [actions, setActions] = useState<ReactNode | null>(null);

    return (
        <HeaderActionsContext.Provider value={{ actions, setActions }}>
            {children}
        </HeaderActionsContext.Provider>
    );
}

export function useHeaderActions() {
    return useContext(HeaderActionsContext);
}
