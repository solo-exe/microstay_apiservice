import * as Joi from 'joi';

export const validateAppConfig = () => {
  return Joi.object({
    // APP REQUIREMENTS
    API_URL: Joi.string().required(),

    // DB REQUIREMEMNTS
    DB_PORT: Joi.number().required(),
    DB_USERNAME: Joi.string().required(),
    DB_PASSWORD: Joi.string().required(),
    DB_NAME: Joi.string().required(),

    // AUTH REQUIREMENTS
    JWT_ACCESS_SECRET: Joi.string().required(),
    JWT_REFRESH_SECRET: Joi.string().required(),
    JWT_ACCESS_EXPIRATION: Joi.string().required(),
    JWT_REFRESH_EXPIRATION: Joi.string().required(),

    // GOOGLE AUTH REQUIREMENTS
    GOOGLE_CLIENT_ID: Joi.string().required(),
    GOOGLE_CLIENT_SECRET: Joi.string().required(),
    GOOGLE_CALLBACK_URL: Joi.string().required(),

    // EMAIL REQUIREMENTS
    SMTP_USER: Joi.string().required(),
    SMTP_PASS: Joi.string().required(),
    SMTP_HOST: Joi.string().required(),
    SMTP_PORT: Joi.number().required(),

    // CLOUDINARY REQUIREMENTS
    CLOUDINARY_CLOUD_NAME: Joi.string().required(),
    CLOUDINARY_API_KEY: Joi.string().required(),
    CLOUDINARY_API_SECRET: Joi.string().required(),

    // OPEN STREET MAP
    NOMINATIM_USER_AGENT: Joi.string().required(),

    // PAYSTACK
    PAYSTACK_SECRET_KEY: Joi.string().required(),
    PAYSTACK_BASE_URL: Joi.string().required(),

    DOJAH_SECRET_KEY: Joi.string().required(),
    DOJAH_BASE_URL: Joi.string().required(),
    DOJAH_APP_ID: Joi.string().required(),
  });
};
