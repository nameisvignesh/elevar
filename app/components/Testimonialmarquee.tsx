const testimonials = [
  {
    id: 'jsr',
    text: 'We tried handling reels ourselves for months and barely got inquiries. After Elevar took over the scripts and editing, our showroom started getting regular WhatsApp messages from homeowners who had actually watched the videos.',
    company: 'JSR Paints',
  },
  {
    id: 'asanaramana',
    text: 'They understood how to explain yoga clearly on camera without making it feel pushy. New class sign-ups picked up within the first few weeks, and the whole process takes almost none of my time.',
    company: 'Asanaramana Yoga Center',
  },
  {
    id: 'lehenga-loops',
    text: 'Bridal shoots used to sit on our hard drives for weeks. Now every collection goes out on schedule with clean lighting and pacing that shows off the fabric properly—brides often show us the reels when they walk in.',
    company: 'Lehenga Loops',
  },
];

export default function TestimonialMarquee() {
  return (
    <section className="py-20 lg:py-28 bg-[#ffffff] border-t border-[#e5e7eb]">
      <div className="site-container">
        <div className="max-w-xl mb-14">
          <p className="text-xs font-medium text-[#667085] mb-3">
            Partner feedback
          </p>
          <h2 className="text-3xl lg:text-4xl font-semibold tracking-[-0.03em] text-[#0b0d12] leading-[1.1] [text-wrap:balance]">
            What our partners say
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-[#e5e7eb]">
          {testimonials.map((item, idx) => (
            <figure
              key={item.id}
              className={`py-8 md:py-10 flex flex-col justify-between gap-8 border-b md:border-b-0 border-[#e5e7eb] ${
                idx > 0 ? 'md:border-l md:pl-8 lg:pl-10' : ''
              } ${idx < testimonials.length - 1 ? 'md:pr-8 lg:pr-10' : ''}`}
            >
              <blockquote className="text-[15px] leading-[1.7] text-[#374151]">
                “{item.text}”
              </blockquote>
              <figcaption className="text-sm font-semibold text-[#0b0d12]">
                {item.company}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
