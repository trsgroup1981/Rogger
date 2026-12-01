<script lang="ts">
  import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-svelte';
  import type { Testimonial } from '$lib/types';

  interface Props {
    testimonials: Testimonial[];
  }

  let { testimonials = [] }: Props = $props();

  let activeIndex = $state(0);

  const current = $derived(testimonials[activeIndex] ?? testimonials[0]);

  function prev() {
    if (testimonials.length === 0) return;
    activeIndex = (activeIndex - 1 + testimonials.length) % testimonials.length;
  }

  function next() {
    if (testimonials.length === 0) return;
    activeIndex = (activeIndex + 1) % testimonials.length;
  }
</script>

<section id="testimonials" class="section-padding bg-white relative overflow-hidden" data-testid="testimonials-section">
  <div class="container-custom">
    <div class="text-center mb-16">
      <span class="overline mb-4 block">Testimonials</span>

      <h2 class="text-3xl sm:text-4xl font-medium tracking-tight text-gray-900 font-[Outfit] mb-6">
        Client <span class="text-[#1B4332]">Success Stories</span>
      </h2>

      <p class="text-gray-600 max-w-2xl mx-auto">
        Hear from our clients who have achieved remarkable results through our textile services.
      </p>
    </div>

    {#if current}
      <div class="max-w-4xl mx-auto">
        <div class="relative bg-[#FAFAFA] border border-gray-100 rounded-2xl p-8 md:p-12">
          <Quote class="absolute top-6 left-6 w-12 h-12 text-[#1B4332] opacity-20" />

          <div class="relative z-10">
            <div class="flex items-center gap-1 mb-6">
              {#each Array(current.rating) as _}
                <Star class="w-5 h-5 text-[#D4A373] fill-[#D4A373]" />
              {/each}
            </div>

            <p class="text-xl md:text-2xl text-gray-700 leading-relaxed mb-8 font-light">
              "{current.quote}"
            </p>

            <div class="flex items-center justify-between flex-wrap gap-4">
              <div class="flex items-center gap-4">
                <img
                  src={current.image_url}
                  alt={current.name}
                  class="w-14 h-14 rounded-full object-cover border-2 border-[#1B4332]/20"
                />
                <div>
                  <div class="text-gray-900 font-medium">{current.name}</div>
                  <div class="text-gray-500 text-sm">{current.role}</div>
                </div>
              </div>

              <div class="flex items-center gap-4">
                <span class="px-3 py-1 bg-[#1B4332]/10 text-[#1B4332] rounded-full text-sm font-medium">
                  {current.vertical}
                </span>
                <span class="text-[#1B4332] font-medium text-sm">{current.result}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-center gap-4 mt-8">
          <button
            type="button"
            onclick={prev}
            class="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm cursor-pointer"
            data-testid="testimonial-prev-btn"
            aria-label="Previous testimonial"
          >
            <ChevronLeft class="w-5 h-5 text-gray-600" />
          </button>

          <div class="flex items-center gap-2">
            {#each testimonials as _, idx}
              <button
                type="button"
                onclick={() => (activeIndex = idx)}
                class={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex ? 'w-6 bg-[#1B4332]' : 'w-2 bg-gray-300'
                }`}
                data-testid={`testimonial-dot-${idx}`}
                aria-label={`View testimonial ${idx + 1}`}
              ></button>
            {/each}
          </div>

          <button
            type="button"
            onclick={next}
            class="p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50 transition-colors shadow-sm cursor-pointer"
            data-testid="testimonial-next-btn"
            aria-label="Next testimonial"
          >
            <ChevronRight class="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>
    {/if}
  </div>
</section>
