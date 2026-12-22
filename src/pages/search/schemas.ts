import * as yup from 'yup';

export const productSchema = yup.object({
  id: yup.number().required(),
  title: yup.string().required(),
  category: yup.string().required(),
  price: yup.number().required(),
  thumbnail: yup.string().defined()
});

/** Only the envelope is required; each product is checked on its own so one bad item doesn't hide the rest. */
export const searchResponseSchema = yup.object({
  products: yup.array().required()
});
