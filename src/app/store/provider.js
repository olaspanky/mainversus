"use client"
import { MantineProvider } from "@mantine/core"
import store from "."
import { Provider } from "react-redux"
import "@mantine/core/styles.css"
import AuthProvider from "../components/AuthProvider"

export function Providers({ children }) {
    return <Provider store={store}>
        <AuthProvider>
            <MantineProvider>
                {children}
            </MantineProvider>
            </AuthProvider>
    </Provider>
}