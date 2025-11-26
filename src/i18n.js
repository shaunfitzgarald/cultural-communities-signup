import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
    en: {
        translation: {
            "welcome": "Welcome to Celebrate Recovery Cultural Communities",
            "select_language": "Select Language",
            "groups": "Available Groups",
            "signup": "Sign Up",
            "name": "Name",
            "first_name": "First Name",
            "last_name": "Last Name",
            "email": "Email",
            "phone": "Phone Number (Optional)",
            "city_state": "City and State",
            "cultural_community": "What is your cultural community?",
            "timezone": "What time zone do you live in?",
            "submit": "Submit",
            "loading": "Loading...",
            "mens_group": "Men's Group",
            "womens_group": "Women's Group",
            "spanish_group": "Spanish Group",
            "waitlist": "Waiting List",
            "description": "Please review the available groups below and choose your desired day and time zone.",
            "spanish_note": "If you want a group in Spanish, sign up for the Spanish option.",
            "slots_filled": "{{count}} of {{total}} slots filled",
            "all_slots_filled": "All {{total}} slots filled",
            "waitlist_count": "{{count}} on waitlist",
            "join_waitlist": "Join Waitlist"
        }
    },
    es: {
        translation: {
            "welcome": "Bienvenido a Comunidades Culturales de Celebrate Recovery",
            "select_language": "Seleccionar Idioma",
            "groups": "Grupos Disponibles",
            "signup": "Inscribirse",
            "name": "Nombre",
            "first_name": "Nombre",
            "last_name": "Apellido",
            "email": "Correo Electrónico",
            "phone": "Número de Teléfono (Opcional)",
            "city_state": "Ciudad y Estado",
            "cultural_community": "¿Cuál es su comunidad cultural?",
            "timezone": "¿En qué zona horaria vive?",
            "submit": "Enviar",
            "loading": "Cargando...",
            "mens_group": "Grupo de Hombres",
            "womens_group": "Grupo de Mujeres",
            "spanish_group": "Grupo en Español",
            "waitlist": "Lista de Espera",
            "description": "Por favor revise los grupos disponibles a continuación y elija su día y zona horaria deseada.",
            "spanish_note": "Si deseas un grupo en español, inscríbete en la opción Español.",
            "slots_filled": "{{count}} de {{total}} espacios ocupados",
            "all_slots_filled": "Todos los {{total}} espacios ocupados",
            "waitlist_count": "{{count}} en lista de espera",
            "join_waitlist": "Unirse a la Lista de Espera"
        }
    }
};

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: "en", // default language
        interpolation: {
            escapeValue: false // react already safes from xss
        }
    });

export default i18n;
