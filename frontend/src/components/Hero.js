export default function Hero() {
  return <section className="max-w-[1360px] mx-auto px-6 lg:px-10 py-8 lg:py-12">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      <div className="lg:col-span-5 flex flex-col items-start gap-6 order-2 lg:order-1">
        <span className="font-label text-label-sm uppercase tracking-widest text-olive">
          Autumn / Winter Capsule</span>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
            STYLE THAT SPEAKS FOR YOU</h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              Tailored essentials crafted from natural wool, organic cotton, and Belgian linen—designed to move effortlessly from morning meetings to quiet evenings.
              </p>
              <div className="pt-2">
                <a href="#new-arrivals" className="inline-flex items-center justify-center bg-light-primary text-light-on-primary px-8 py-3.5 rounded-none font-label text-label-lg uppercase tracking-widest hover:bg-olive transition-colors">
                  Explore Collection</a></div></div><div className="lg:col-span-7 order-1 lg:order-2">
                    <div className="aspect-[16/10] lg:aspect-[4/3] w-full bg-light-surface-container-low overflow-hidden">
                    <img src="https://lh3.googleusercontent.com/aida/ALJJyrDOrD3kUk58z0e0n3r9xg8jdbOT3W2nCqdXtcpCuAB0MpbDxdc_PQ5v2l3jM4XQfCxfCCYby_Wu_6LDTwn6EnleAxH-xQGA-Y9rYrtEDk-sb04-6KVYMAT8DvM-DVBqi7EdKNJRWuBIP-MmiD4OKmKaZ_kmtUatVv921wE9uA9_nHlgtgMGN96MQohrciGdaebvY8e0pT1tHd7HTJgONhc3oI8XjKOhgTyIJAivAnNJ34FTkLBz-GxsZg" 
                    alt="Man wearing a tailored sand wool overcoat over an ivory knit turtleneck and charcoal pleated trousers" 
                    className="w-full h-full object-cover object-center" />
                    </div>
                    </div>
                    </div>
                    </section>;
}
