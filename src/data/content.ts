export const faqs = [
  ['How do I place an order?', 'Add your items to the cart, fill in your checkout details, then send the prepared message in WhatsApp. HighFive will confirm availability, delivery and payment arrangements.'],
  ['How do I send my portrait for a photo pendant?', 'Add the Personalized Photo Pendant, write any instructions you have, then send the photo in the WhatsApp conversation with the store.'],
  ['Do you deliver across Ghana?', 'HighFive offers nationwide delivery in Ghana. Share your area at checkout so the store can confirm timing and the delivery charge.'],
  ['How long will delivery take?', 'Share your delivery area and preferred date at checkout. HighFive will confirm when your order can be delivered in the WhatsApp conversation.'],
  ['Can I pick up my order?', 'Select Pickup at checkout so the store can confirm the collection point and time with you.'],
  ['When will I receive payment details?', 'The store will discuss payment arrangements when confirming your order on WhatsApp.'],
  ['Can I return or exchange a piece?', 'Contact the store with your order details. Ask about the applicable return or exchange terms before confirming your order, especially for personalized items.'],
] as const;

export const policies = {
  delivery: {
    title: 'Delivery & Shipping',
    paragraphs: [
      'HighFive Supply Store offers nationwide delivery in Ghana. Include your town or neighbourhood and a preferred date when preparing an order.',
      'The store will confirm availability, expected timing and the delivery fee in your WhatsApp conversation. If you request pickup, the store will confirm the collection point and time.',
    ],
  },
  returns: {
    title: 'Returns & Exchanges',
    paragraphs: [
      'Ask HighFive for the return or exchange terms that apply to your order before confirming payment. This is especially important for gifts made with your chosen photo or design.',
      'If there is a problem with your item, contact the store with the product name, your order details and a description of the issue.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    paragraphs: [
      'Prices on the site are in Ghana cedis. The cart subtotal covers the products. The store confirms availability, delivery charges and payment arrangements during the WhatsApp conversation.',
      'Sending your order message starts an enquiry. Review the details and confirm the final order with HighFive before paying. For personalized pieces, check your customization instructions and share the correct image in the chat.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    paragraphs: [
      'The storefront saves your cart and wishlist in your browser. Customization notes for a single-item purchase may be stored for the duration of your browser tab. You can remove this information by clearing site data. A portrait selected for preview stays in this browser tab until you remove it or reload the site.',
      'The storefront uses the checkout details you enter to compose a message. When you open WhatsApp, the order details are passed to WhatsApp so you can review and send the message to the store. WhatsApp handles information shared through its service.',
      'Share only the details needed to fulfil your order. For questions about the information you share with HighFive, contact the store.',
    ],
  },
} as const;

