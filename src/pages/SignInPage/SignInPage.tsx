import { useNavigate } from "react-router-dom";
import { ErrorMessage, Field, Formik } from "formik";
import * as yup from "yup";

import { api } from "../../api/api.ts";
import { setCookie } from "../../helpers/cookie";

interface MyValues {
    email: string;
    password: string;
}
interface MyResponse {
    message: string;
    user?: {
        email: string;
    };
    access_token?: string;
    refresh_token?: string;
}

export const SignInPage = () => {
    const nav = useNavigate();

    const initialValues = {
        email: "",
        password: ""
    };

    const onSubmit = (values: MyValues) => {
        api.post("/auth/login/", values).then((response) => {
            const myResponse = response as MyResponse;
            if (myResponse.access_token && myResponse.refresh_token) {
                localStorage.setItem("access_token", myResponse.access_token);
                setCookie("refresh_token", myResponse.refresh_token, 14);
                nav("/");
            }
        });
    };

    const validationSchema = yup.object({
        email: yup
            .string()
            .max(100, "Слишком много символов!")
            .matches(/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{1,64}$/i, "Неправильный email!")
            .required("Обязательное поле!"),
        password: yup
            .string()
            .min(8, "Минимум 8 символов")
            .matches(
                /^.*(?=.*[a-z])(?=.*[A-Z])(?=.*\d).*$/,
                "Пароль должен содержать буквы верхнего и нижнего регистра, а также цифры!"
            )
            .required("Обязательное поле!")
    });

    return (
        <main className="container-fluid d-flex min-vh-100 align-items-center justify-content-center bg-light py-4">
            <div className="card border-0 shadow-sm w-100" style={{ maxWidth: "420px" }}>
                <div className="card-body p-4">
                    <h1 className="h3 mb-4 text-center">Войти в систему</h1>
                    <Formik
                        initialValues={initialValues}
                        onSubmit={onSubmit}
                        validationSchema={validationSchema}
                        validateOnBlur={false}
                    >
                        {({ handleSubmit, errors, touched, submitCount }) => {
                            const showErrors = submitCount > 0;

                            return (
                                <form onSubmit={handleSubmit} noValidate>
                                    <div className="mb-3">
                                        <label htmlFor="email" className="form-label">
                                            Email*
                                        </label>
                                        <Field
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="Введите email"
                                            autoComplete="email"
                                            className={`form-control${
                                                showErrors && touched.email && errors.email
                                                    ? " is-invalid"
                                                    : ""
                                            }`}
                                        />
                                        {showErrors && (
                                            <ErrorMessage
                                                name="email"
                                                component="div"
                                                className="invalid-feedback"
                                            />
                                        )}
                                    </div>

                                    <div className="mb-4">
                                        <label htmlFor="password" className="form-label">
                                            Пароль*
                                        </label>
                                        <Field
                                            id="password"
                                            name="password"
                                            type="password"
                                            placeholder="Введите пароль"
                                            autoComplete="current-password"
                                            className={`form-control${
                                                showErrors && touched.password && errors.password
                                                    ? " is-invalid"
                                                    : ""
                                            }`}
                                        />
                                        {showErrors && (
                                            <ErrorMessage
                                                name="password"
                                                component="div"
                                                className="invalid-feedback"
                                            />
                                        )}
                                    </div>

                                    <div className="d-flex flex-column flex-sm-row gap-2">
                                        <button type="submit" className="btn btn-primary flex-fill">
                                            Войти
                                        </button>
                                    </div>
                                </form>
                            );
                        }}
                    </Formik>
                </div>
            </div>
        </main>
    );
};
