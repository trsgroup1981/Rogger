<script lang="ts">
  import { ArrowRight, Calendar, Clock, X } from 'lucide-svelte';
  import type { Article } from '$lib/types';

  interface Props {
    articles: Article[];
  }

  let { articles = [] }: Props = $props();

  let showAll = $state(false);
  let activeArticle = $state<Article | null>(null);
  let loadingArticle = $state(false);

  const visibleArticles = $derived(showAll ? articles : articles.slice(0, 3));

  async function openArticle(article: Article) {
    activeArticle = article;
    loadingArticle = true;
    try {
      const res = await fetch(`/api/articles/${article.id}`);
      if (res.ok) {
        const data = await res.json();
        if (data.item) activeArticle = data.item;
      }
    } catch (err) {
      console.error('Failed to fetch article detail:', err);
    } finally {
      loadingArticle = false;
    }
  }
</script>

<section id="blog" class="section-padding bg-[#FAFAFA] relative" data-testid="blog-section">
  <div class="container-custom">
    <div class="flex flex-col md:flex-row md:items-end md:justify-between mb-12">
      <div>
        <span class="overline mb-4 block">Insights &amp; News</span>
        <h2 class="text-3xl sm:text-4xl font-medium tracking-tight text-gray-900 font-[Outfit]">
          Textile <span class="text-[#1B4332]">Insights</span>
        </h2>
      </div>

      <p class="text-gray-600 max-w-md mt-4 md:mt-0">
        Stay updated with the latest fabric guides, textile sourcing tips, and apparel industry news.
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
      {#each visibleArticles as article (article.id)}
        <article
          class="blog-card group"
          data-testid={`blog-article-${article.id}`}
        >
          <button
            type="button"
            onclick={() => openArticle(article)}
            class="w-full h-full text-left flex flex-col cursor-pointer"
          >
            <div class="relative h-48 w-full overflow-hidden">
              <img src={article.image_url} alt={article.title} class="w-full h-full object-cover" />
              <div class="absolute top-4 left-4">
                <span class="px-3 py-1 bg-[#1B4332] text-white text-xs font-medium rounded-full">
                  {article.category}
                </span>
              </div>
            </div>

            <div class="p-6 flex-1 flex flex-col">
              <div class="flex items-center gap-4 text-gray-400 text-sm mb-3">
                <span class="flex items-center gap-1">
                  <Calendar class="w-4 h-4" />
                  {article.date_label}
                </span>
                <span class="flex items-center gap-1">
                  <Clock class="w-4 h-4" />
                  {article.read_time}
                </span>
              </div>

              <h3 class="text-lg font-medium text-gray-900 mb-2 group-hover:text-[#1B4332] transition-colors line-clamp-2">
                {article.title}
              </h3>

              <p class="text-gray-500 text-sm line-clamp-2 mb-4 flex-1">{article.excerpt}</p>

              <div class="flex items-center gap-2 text-[#1B4332] text-sm font-medium group-hover:gap-3 transition-all">
                Read More
                <ArrowRight class="w-4 h-4" />
              </div>
            </div>
          </button>
        </article>
      {/each}
    </div>

    {#if articles.length > 3}
      <div class="text-center">
        <button
          type="button"
          onclick={() => (showAll = !showAll)}
          class="btn-secondary"
          data-testid="blog-view-all-btn"
        >
          {showAll ? 'Show Fewer Articles' : 'View All Articles'}
          <ArrowRight class="w-4 h-4" />
        </button>
      </div>
    {/if}
  </div>
</section>

<!-- Article Reader Modal -->
{#if activeArticle}
  <div
    class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-label={activeArticle.title}
  >
    <div class="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
      <div class="relative h-64">
        <img src={activeArticle.image_url} alt={activeArticle.title} class="w-full h-full object-cover" />
        <button
          type="button"
          onclick={() => (activeArticle = null)}
          class="absolute top-4 right-4 p-2 bg-white/90 rounded-full text-gray-800 hover:bg-white cursor-pointer"
          aria-label="Close article"
        >
          <X class="w-5 h-5" />
        </button>
        <span class="absolute bottom-4 left-4 badge-primary">{activeArticle.category}</span>
      </div>

      <div class="p-6 md:p-8">
        <div class="flex items-center gap-4 text-gray-400 text-sm mb-3">
          <span class="flex items-center gap-1">
            <Calendar class="w-4 h-4" />
            {activeArticle.date_label}
          </span>
          <span class="flex items-center gap-1">
            <Clock class="w-4 h-4" />
            {activeArticle.read_time}
          </span>
        </div>

        <h3 class="text-2xl md:text-3xl font-medium text-gray-900 font-[Outfit] mb-4">
          {activeArticle.title}
        </h3>

        {#if loadingArticle}
          <p class="text-gray-400 text-sm mb-4">Loading full article...</p>
        {/if}

        <div class="space-y-4 text-gray-600 leading-relaxed">
          {#each activeArticle.content.split('\n\n') as paragraph}
            <p>{paragraph}</p>
          {/each}
        </div>

        <div class="mt-8 pt-6 border-t border-gray-100 flex justify-end">
          <button
            type="button"
            onclick={() => (activeArticle = null)}
            class="btn-primary py-2.5 px-6 text-sm"
          >
            Close Article
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}
