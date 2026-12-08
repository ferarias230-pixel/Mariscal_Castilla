const WhatsappButton = () => {
  const Numero = "51900651800";
  const Mensaje = "¡Hola! Estoy interesado en sus servicios.";
  const whatsappLink = `https://wa.me/${Numero}?text=${encodeURIComponent(Mensaje)}`;

  return (
    <a
      href={whatsappLink}
      target="_blank"
      rel="noopener noreferrer"
      data-cy="whatsapp-btn"
      className="fixed bottom-4 right-4 z-[100] w-14 h-14 flex items-center justify-center bg-green-500 text-white rounded-full shadow-lg hover:bg-green-600 transition duration-300"
    >
      <i className="bi bi-whatsapp text-3xl"></i>
    </a>
  );
};

export default WhatsappButton;