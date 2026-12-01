<script lang="ts">
  import { ArrowRight, Shirt } from 'lucide-svelte';

  function scrollToSection(href: string) {
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }
</script>

<section
  id="top"
  class="min-h-screen flex items-center bg-[#FAFAFA] relative overflow-hidden pt-20"
  data-testid="hero-section"
>
  <div class="container-custom relative z-10">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-12 lg:py-0">
      <div>
        <span class="overline mb-4 block">Rogger Apparels Pvt Ltd</span>

        <h1 class="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight text-gray-900 font-[Outfit] mb-6">
          Empowering
          <span class="font-medium text-[#1B4332]">Quality</span>
          <br />
          &amp; <span class="font-medium text-[#D4A373]">Style</span>
        </h1>

        <p class="text-lg text-gray-600 max-w-xl mb-8 leading-relaxed">
          One trusted brand. From bespoke apparel manufacturing and global fabric sourcing to wholesale textile
          solutions — we deliver excellence and style at every turn.
        </p>

        <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <button
            type="button"
            onclick={() => scrollToSection('#textiles')}
            class="btn-primary group"
            data-testid="hero-explore-textiles-btn"
          >
            <Shirt class="w-5 h-5" />
            Explore Textiles
            <ArrowRight class="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            onclick={() => scrollToSection('#contact')}
            class="btn-secondary group"
            data-testid="hero-contact-btn"
          >
            Request a Quote
            <ArrowRight class="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        <div class="flex items-center gap-8 mt-12 pt-8 border-t border-gray-200">
          <div>
            <div class="text-3xl font-semibold text-[#1B4332]">10+</div>
            <div class="text-sm text-gray-500">Years Experience</div>
          </div>
          <div class="w-px h-12 bg-gray-200"></div>
          <div>
            <div class="text-3xl font-semibold text-[#1B4332]">5000+</div>
            <div class="text-sm text-gray-500">Happy Clients</div>
          </div>
          <div class="w-px h-12 bg-gray-200"></div>
          <div>
            <div class="text-3xl font-semibold text-[#1B4332]">95%</div>
            <div class="text-sm text-gray-500">Success Rate</div>
          </div>
        </div>
      </div>

      <div class="relative">
        <div class="relative rounded-2xl overflow-hidden shadow-2xl">
          <img
            src="/images/hero-apparel.jpg"
            alt="Premium Textiles and Apparel"
            class="w-full h-[500px] lg:h-[600px] object-cover"
          />
          <div class="absolute inset-0 bg-gradient-to-tr from-[#1B4332]/20 to-transparent"></div>
        </div>

        <div class="absolute -bottom-6 -left-6 bg-white p-6 rounded-xl shadow-xl">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 bg-[#1B4332] rounded-full flex items-center justify-center">
              <Shirt class="w-6 h-6 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">Since 1981</div>
              <div class="text-sm text-gray-500">Trusted Legacy</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="absolute top-1/4 right-0 w-96 h-96 bg-[#1B4332]/5 rounded-full blur-3xl pointer-events-none"></div>
  <div class="absolute bottom-1/4 left-0 w-64 h-64 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none"></div>
</section>
