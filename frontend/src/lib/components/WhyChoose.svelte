<script lang="ts">
  import { Award, ShieldCheck, Shirt, Users } from 'lucide-svelte';

  const advantages = [
    {
      icon: Award,
      title: 'Textile Expertise',
      description: 'Unique combination of traditional craftsmanship and modern textile engineering under one roof.',
      color: 'bg-[#1B4332]'
    },
    {
      icon: Users,
      title: 'Trusted by Clients',
      description: 'Over 5000+ satisfied clients across retail apparel, wholesale, and custom textile divisions.',
      color: 'bg-[#2D6A4F]'
    },
    {
      icon: Shirt,
      title: 'Market Experience',
      description: '10+ years of proven track record in the textile manufacturing and apparel supply industry.',
      color: 'bg-[#40916C]'
    },
    {
      icon: ShieldCheck,
      title: 'Quality Assurance',
      description: 'Rigorous standards and transparent practices in all our services.',
      color: 'bg-[#D4A373]'
    }
  ];
</script>

<section id="why-choose" class="section-padding bg-[#FAFAFA] relative" data-testid="why-choose-section">
  <div class="container-custom">
    <div class="text-center mb-16">
      <span class="overline mb-4 block">Why Choose Us</span>

      <h2 class="text-3xl sm:text-4xl font-medium tracking-tight text-gray-900 font-[Outfit] mb-6">
        The <span class="text-[#1B4332]">Rogger</span> Advantage
      </h2>

      <p class="text-gray-600 max-w-2xl mx-auto">
        What sets us apart is our commitment to excellence in fabric quality and textile trading. Here's why clients
        trust us.
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
      {#each advantages as item}
        {@const Icon = item.icon}
        <div
          class="bg-white border border-gray-100 p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 text-center group"
        >
          <div
            class={`w-16 h-16 ${item.color} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform`}
          >
            <Icon class="w-8 h-8 text-white" />
          </div>
          <h3 class="text-xl font-medium text-gray-900 mb-3">{item.title}</h3>
          <p class="text-gray-500 leading-relaxed">{item.description}</p>
        </div>
      {/each}
    </div>

    <div class="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm">
      <div class="flex flex-wrap items-center justify-center gap-8 md:gap-16">
        <div class="text-center">
          <div class="text-4xl md:text-5xl font-semibold text-[#1B4332]">100%</div>
          <div class="text-gray-500 text-sm mt-1">Transparent</div>
        </div>

        <div class="w-px h-12 bg-gray-200 hidden md:block"></div>

        <div class="text-center">
          <div class="text-4xl md:text-5xl font-semibold text-[#1B4332]">ISO</div>
          <div class="text-gray-500 text-sm mt-1">Certified</div>
        </div>

        <div class="w-px h-12 bg-gray-200 hidden md:block"></div>

        <div class="text-center">
          <div class="text-4xl md:text-5xl font-semibold text-[#1B4332]">24/7</div>
          <div class="text-gray-500 text-sm mt-1">Support</div>
        </div>
      </div>
    </div>
  </div>
</section>
