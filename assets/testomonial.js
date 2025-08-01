document.addEventListener("DOMContentLoaded", function () {
  $('.testimonial-slider').slick({
    dots: true,
    arrows: true,
    autoplay: false,
    autoplaySpeed: 4000,
    slidesToShow: 1,
    slidesToScroll: 1,
    adaptiveHeight: true,
    responsive: [
      {
        breakpoint: 768, // tablets
        settings: {
          arrows: false, // optional for mobile view
          dots: true
        }
      },
      {
        breakpoint: 480, // small devices
        settings: {
          arrows: false,
          dots: true
        }
      }
    ]
  });
});
