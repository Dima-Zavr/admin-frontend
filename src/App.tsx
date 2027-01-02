import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { Header } from "./pages/MainPage/Header.tsx";
import { SignInPage } from "./pages/SignInPage/SignInPage.tsx";

const router = createBrowserRouter([
    {
        path: "/",
        element: <Header />,
        children: [
            {
                path: "",
                element: <></>
            }
        ]
    },
    {
        path: "/signin",
        element: <SignInPage />
    }
]);

export const App = () => {
    return <RouterProvider router={router} />;
};
