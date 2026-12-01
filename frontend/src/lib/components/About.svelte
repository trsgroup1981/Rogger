<script lang="ts">
  import { Award, Eye, Target } from 'lucide-svelte';

  const stats = [
    { number: '10+', label: 'Years Experience' },
    { number: '5000+', label: 'Clients Served' },
    { number: '95%', label: 'Success Rate' },
    { number: '24/7', label: 'Support' }
  ];
</script>

<section id="about" class="section-padding bg-white relative" data-testid="about-section">
  <div class="container-custom">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
      <div class="relative">
        <div class="relative rounded-2xl overflow-hidden">
          <img
            src="/images/about-studio.jpg"
            alt="Rogger Corporate Office and Textile Studio"
            class="w-full h-[450px] lg:h-[550px] object-cover"
          />
        </div>

        <div class="absolute -bottom-8 -right-8 bg-white p-6 rounded-xl shadow-xl hidden lg:block">
          <div class="flex items-center gap-3 mb-3">
            <Award class="w-8 h-8 text-[#D4A373]" />
            <span class="text-lg font-semibold text-gray-900">Trusted Partner</span>
          </div>
          <p class="text-gray-500 text-sm max-w-xs">
            Recognized for excellence in the textile and apparel sector since 1981.
          </p>
        </div>
      </div>

      <div>
        <span class="overline mb-4 block">About Us</span>

        <h2 class="text-3xl sm:text-4xl font-medium tracking-tight text-gray-900 font-[Outfit] mb-6">
          Building <span class="text-[#1B4332]">Trust</span> Through Excellence
        </h2>

        <p class="text-gray-600 leading-relaxed mb-8">
          Rogger Apparels Pvt Ltd stands at the intersection of heritage and fashion. With our deep expertise in
          textile manufacturing, global fabric sourcing, and wholesale apparel supply, we provide unparalleled
          services that empower brands, boutiques, and businesses.
        </p>

        <div class="space-y-6 mb-8">
          <div class="flex items-start gap-4">
            <div class="p-3 bg-[#1B4332]/10 rounded-lg flex-shrink-0">
              <Eye class="w-6 h-6 text-[#1B4332]" />
            </div>
            <div>
              <h3 class="text-gray-900 font-medium mb-1">Our Vision</h3>
              <p class="text-gray-500 text-sm leading-relaxed">
                To become a leading name in the global textile and apparel industry, known for integrity and innovation.
              </p>
            </div>
          </div>

          <div class="flex items-start gap-4">
            <div class="p-3 bg-[#D4A373]/10 rounded-lg flex-shrink-0">
              <Target class="w-6 h-6 text-[#D4A373]" />
            </div>
            <div>
              <h3 class="text-gray-900 font-medium mb-1">Our Mission</h3>
              <p class="text-gray-500 text-sm leading-relaxed">
                Delivering consistent value through precision fabric sourcing and premium quality textiles for our
                global clientele.
              </p>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {#each stats as stat}
            <div class="stat-card">
              <div class="text-2xl sm:text-3xl font-semibold text-[#1B4332] mb-1">{stat.number}</div>
              <div class="text-gray-500 text-xs sm:text-sm">{stat.label}</div>
            </div>
          {/each}
        </div>
      </div>
    </div>
  </div>
</section>
