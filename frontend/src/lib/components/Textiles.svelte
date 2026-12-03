<script lang="ts">
  import { ArrowRight, CheckCircle2, Layers, Package, Search, Sparkles, X } from 'lucide-svelte';
  import type { TextileProduct } from '$lib/types';

  interface Props {
    products: TextileProduct[];
    onRequestQuote?: (product: TextileProduct | null, category?: string) => void;
  }

  let { products = [], onRequestQuote }: Props = $props();

  const divisions = [
    {
      title: 'Premium Apparel',
      description: 'High-quality fabrics and contemporary designs for all occasions.',
      image: '/images/textile-hero.jpg'
    },
    {
      title: 'Bulk Textile Trading',
      description: 'Wholesale solutions for businesses with competitive pricing.',
      image: '/images/bulk-trading.jpg'
    },
    {
      title: 'Global Sourcing',
      description: 'Access to premium materials from across the globe.',
      image: '/images/global-sourcing.jpg'
    },
    {
      title: 'Custom Orders',
      description: 'Tailored textile solutions to meet your specific requirements.',
      image: '/images/custom-orders.jpg'
    }
  ];

  const categories = ['All', 'Premium Apparel', 'Bulk Trading', 'Global Sourcing', 'Custom Orders'];

  let catalogOpen = $state(false);
  let selectedCategory = $state('All');
  let searchQuery = $state('');
  let filteredProducts = $state<TextileProduct[]>([]);
  let loadingCatalog = $state(false);
  let selectedProduct = $state<TextileProduct | null>(null);

  async function fetchCatalog(category: string, query: string) {
    loadingCatalog = true;
    try {
      const params = new URLSearchParams();
      if (category && category !== 'All') params.set('category', category);
      if (query.trim()) params.set('q', query.trim());
      const res = await fetch(`/api/textiles?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        filteredProducts = data.items || [];
      }
    } catch (err) {
      console.error('Failed to filter textiles:', err);
      filteredProducts = products;
    } finally {
      loadingCatalog = false;
    }
  }

  function openCatalog(initialCategory = 'All') {
    selectedCategory = initialCategory;
    searchQuery = '';
    catalogOpen = true;
    fetchCatalog(initialCategory, '');
  }

  function openCategoryCard(category: string) {
    openCatalog(category);
  }

  function handleCategoryChange(cat: string) {
    selectedCategory = cat;
    fetchCatalog(cat, searchQuery);
  }

  function handleSearchInput() {
    fetchCatalog(selectedCategory, searchQuery);
  }

  function requestQuoteFor(product: TextileProduct | null, category?: string) {
    selectedProduct = null;
    catalogOpen = false;
    if (onRequestQuote) {
      onRequestQuote(product, category);
    }
    const el = document.querySelector('#contact-form') || document.querySelector('#contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }
</script>

<section id="textiles" class="section-padding bg-white relative overflow-hidden" data-testid="textile-section">
  <div class="container-custom">
    <div class="text-center mb-16">
      <span class="overline mb-4 block">Textile Division</span>

      <h2 class="text-3xl sm:text-4xl font-medium tracking-tight text-gray-900 font-[Outfit] mb-6">
        Premium <span class="text-[#D4A373]">Textiles</span>
      </h2>

      <p class="text-gray-600 max-w-3xl mx-auto leading-relaxed">
        Discover our extensive range of premium textiles and apparel. We combine traditional craftsmanship with modern
        trends to deliver products that meet the highest standards of quality and style.
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 mb-12">
      <button
        type="button"
        onclick={() => openCategoryCard('Premium Apparel')}
        class="md:col-span-8 relative rounded-2xl overflow-hidden group cursor-pointer text-left"
      >
        <img
          src="/images/textile-hero.jpg"
          alt="Premium Textiles"
          class="w-full h-[300px] md:h-[400px] object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div class="absolute bottom-6 left-6 right-6">
          <span class="badge-accent inline-flex items-center gap-2 mb-3">
            <Sparkles class="w-4 h-4" />
            Premium Quality
          </span>
          <h3 class="text-2xl font-medium text-white mb-2">Premium Apparel Collection</h3>
          <p class="text-white/80 text-sm">High-quality fabrics and contemporary designs for all occasions.</p>
        </div>
      </button>

      <div class="md:col-span-4 grid grid-rows-2 gap-6">
        <button
          type="button"
          onclick={() => openCategoryCard('Bulk Trading')}
          class="relative rounded-2xl overflow-hidden group cursor-pointer text-left h-[188px] md:h-auto"
        >
          <img
            src="/images/bulk-trading.jpg"
            alt="Bulk Trading"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          <div class="absolute bottom-4 left-4">
            <h3 class="text-lg font-medium text-white">Bulk Trading</h3>
          </div>
        </button>

        <button
          type="button"
          onclick={() => openCategoryCard('Global Sourcing')}
          class="relative rounded-2xl overflow-hidden group cursor-pointer text-left h-[188px] md:h-auto"
        >
          <img
            src="/images/global-sourcing.jpg"
            alt="Global Sourcing"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          <div class="absolute bottom-4 left-4">
            <h3 class="text-lg font-medium text-white">Global Sourcing</h3>
          </div>
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
      {#each divisions as item}
        <button
          type="button"
          onclick={() => openCategoryCard(item.title)}
          class="service-card group cursor-pointer text-left"
        >
          <div class="h-40 overflow-hidden">
            <img src={item.image} alt={item.title} class="w-full h-full object-cover" />
          </div>
          <div class="p-5">
            <h3 class="text-lg font-medium text-gray-900 mb-2 group-hover:text-[#D4A373] transition-colors">
              {item.title}
            </h3>
            <p class="text-gray-500 text-sm">{item.description}</p>
          </div>
        </button>
      {/each}
    </div>

    <div class="text-center">
      <button
        type="button"
        onclick={() => openCatalog('All')}
        class="btn-primary group"
        data-testid="textile-view-collection-btn"
      >
        View Full Collection
        <ArrowRight class="w-4 h-4 transition-transform group-hover:translate-x-1" />
      </button>
    </div>
  </div>
</section>

<!-- Interactive Textile Catalog Modal (SQLite-backed) -->
{#if catalogOpen}
  <div
    class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Textile Collection Catalog"
  >
    <div class="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
      <div class="flex items-center justify-between px-6 py-5 border-b border-gray-100">
        <div>
          <span class="overline block mb-1">Rogger Textile Catalog</span>
          <h3 class="text-2xl font-medium text-gray-900 font-[Outfit]">Explore Fabrics &amp; Apparel</h3>
        </div>
        <button
          type="button"
          onclick={() => (catalogOpen = false)}
          class="p-2 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
          aria-label="Close catalog"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <div class="px-6 py-4 bg-[#FAFAFA] border-b border-gray-100 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div class="flex flex-wrap gap-2">
          {#each categories as cat}
            <button
              type="button"
              onclick={() => handleCategoryChange(cat)}
              class={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#1B4332] text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-[#1B4332] hover:text-[#1B4332]'
              }`}
            >
              {cat}
            </button>
          {/each}
        </div>

        <div class="relative w-full md:w-64">
          <Search class="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            bind:value={searchQuery}
            oninput={handleSearchInput}
            placeholder="Search fabrics, GSM..."
            class="input-light w-full pl-9 py-2 text-sm"
          />
        </div>
      </div>

      <div class="p-6 overflow-y-auto flex-1">
        {#if loadingCatalog}
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each [1, 2, 3] as _}
              <div class="h-72 rounded-xl bg-gray-100 animate-pulse"></div>
            {/each}
          </div>
        {:else if filteredProducts.length === 0}
          <div class="text-center py-12">
            <Package class="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p class="text-gray-600 font-medium">No matching textile products found.</p>
            <button
              type="button"
              onclick={() => {
                searchQuery = '';
                handleCategoryChange('All');
              }}
              class="mt-3 text-sm text-[#1B4332] font-medium hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        {:else}
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each filteredProducts as product (product.id)}
              <div class="service-card flex flex-col">
                <div class="relative h-44 overflow-hidden">
                  <img src={product.image_url} alt={product.title} class="w-full h-full object-cover" />
                  <span class="absolute top-3 left-3 px-3 py-1 bg-[#1B4332] text-white text-xs font-medium rounded-full">
                    {product.category}
                  </span>
                </div>
                <div class="p-5 flex-1 flex flex-col">
                  <h4 class="text-lg font-medium text-gray-900 mb-2">{product.title}</h4>
                  <p class="text-gray-500 text-sm mb-4 flex-1">{product.short_description}</p>
                  <div class="text-xs text-gray-500 space-y-1 mb-4 pt-3 border-t border-gray-100">
                    <div><span class="font-medium text-gray-700">Composition:</span> {product.fabric_composition}</div>
                    <div><span class="font-medium text-gray-700">Weight:</span> {product.gsm} | <span class="font-medium text-gray-700">MOQ:</span> {product.moq}</div>
                  </div>
                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      onclick={() => (selectedProduct = product)}
                      class="flex-1 px-3 py-2 text-xs font-medium border border-[#1B4332] text-[#1B4332] rounded-lg hover:bg-[#1B4332] hover:text-white transition-colors cursor-pointer"
                    >
                      Specifications
                    </button>
                    <button
                      type="button"
                      onclick={() => requestQuoteFor(product, product.category)}
                      class="flex-1 px-3 py-2 text-xs font-medium bg-[#1B4332] text-white rounded-lg hover:bg-[#2D6A4F] transition-colors cursor-pointer"
                    >
                      Request Quote
                    </button>
                  </div>
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    </div>
  </div>
{/if}

<!-- Product Specifications Modal -->
{#if selectedProduct}
  <div
    class="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-label={selectedProduct.title}
  >
    <div class="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
      <div class="relative h-60">
        <img src={selectedProduct.image_url} alt={selectedProduct.title} class="w-full h-full object-cover" />
        <button
          type="button"
          onclick={() => (selectedProduct = null)}
          class="absolute top-4 right-4 p-2 bg-white/90 rounded-full text-gray-800 hover:bg-white cursor-pointer"
          aria-label="Close specifications"
        >
          <X class="w-5 h-5" />
        </button>
        <span class="absolute bottom-4 left-4 badge-primary">{selectedProduct.category}</span>
      </div>

      <div class="p-6">
        <h3 class="text-2xl font-medium text-gray-900 font-[Outfit] mb-3">{selectedProduct.title}</h3>
        <p class="text-gray-600 text-sm leading-relaxed mb-6">{selectedProduct.description}</p>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAFAFA] p-4 rounded-xl border border-gray-100 mb-6 text-sm">
          <div class="flex items-start gap-2">
            <Layers class="w-4 h-4 text-[#1B4332] mt-0.5 flex-shrink-0" />
            <div>
              <div class="text-gray-400 text-xs">Composition</div>
              <div class="text-gray-900 font-medium">{selectedProduct.fabric_composition}</div>
            </div>
          </div>
          <div class="flex items-start gap-2">
            <CheckCircle2 class="w-4 h-4 text-[#1B4332] mt-0.5 flex-shrink-0" />
            <div>
              <div class="text-gray-400 text-xs">Fabric Weight</div>
              <div class="text-gray-900 font-medium">{selectedProduct.gsm}</div>
            </div>
          </div>
          <div class="flex items-start gap-2">
            <Package class="w-4 h-4 text-[#1B4332] mt-0.5 flex-shrink-0" />
            <div>
              <div class="text-gray-400 text-xs">Minimum Order (MOQ)</div>
              <div class="text-gray-900 font-medium">{selectedProduct.moq}</div>
            </div>
          </div>
          <div class="flex items-start gap-2">
            <Sparkles class="w-4 h-4 text-[#1B4332] mt-0.5 flex-shrink-0" />
            <div>
              <div class="text-gray-400 text-xs">Lead Time &amp; Origin</div>
              <div class="text-gray-900 font-medium">{selectedProduct.lead_time} • {selectedProduct.origin}</div>
            </div>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row gap-3 justify-end">
          <button
            type="button"
            onclick={() => (selectedProduct = null)}
            class="px-5 py-2.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
          >
            Back to Catalog
          </button>
          <button
            type="button"
            onclick={() => requestQuoteFor(selectedProduct, selectedProduct?.category)}
            class="btn-primary py-2.5 px-6 text-sm"
          >
            Request Swatch / Quote
            <ArrowRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}
