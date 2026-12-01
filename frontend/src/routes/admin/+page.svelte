<script lang="ts">
  import { onMount } from 'svelte';
  import { ArrowLeft, CheckCircle2, Clock, Mail, Phone, RefreshCw, Trash2 } from 'lucide-svelte';
  import type { Inquiry } from '$lib/types';

  let inquiries = $state<Inquiry[]>([]);
  let loading = $state(true);
  let statusFilter = $state('all');
  let error = $state('');

  async function loadInquiries() {
    loading = true;
    error = '';
    try {
      const qs = statusFilter !== 'all' ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const res = await fetch(`/api/inquiries${qs}`);
      if (!res.ok) throw new Error('Failed to fetch inquiries');
      const data = await res.json();
      inquiries = data.items || [];
    } catch (err) {
      error = 'Could not load inquiries from SQLite backend.';
      console.error(err);
    } finally {
      loading = false;
    }
  }

  async function updateStatus(id: number, status: 'new' | 'in_progress' | 'resolved') {
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        inquiries = inquiries.map((item) => (item.id === id ? { ...item, status } : item));
      }
    } catch (err) {
      console.error('Update status failed:', err);
    }
  }

  async function deleteInquiry(id: number) {
    try {
      const res = await fetch(`/api/inquiries/${id}`, { method: 'DELETE' });
      if (res.ok) {
        inquiries = inquiries.filter((item) => item.id !== id);
      }
    } catch (err) {
      console.error('Delete inquiry failed:', err);
    }
  }

  onMount(loadInquiries);
</script>

<div class="min-h-screen bg-[#FAFAFA] py-10">
  <div class="container-custom">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
      <div>
        <a
          href="/"
          class="inline-flex items-center gap-2 text-sm font-medium text-[#1B4332] hover:underline mb-2"
        >
          <ArrowLeft class="w-4 h-4" />
          Back to Rogger Apparels Website
        </a>
        <h1 class="text-3xl font-medium text-gray-900 font-[Outfit]">Textile Inquiry Portal</h1>
        <p class="text-sm text-gray-500">Live SQLite records submitted from the Contact Us &amp; Quote forms.</p>
      </div>

      <div class="flex items-center gap-3">
        <select
          bind:value={statusFilter}
          onchange={loadInquiries}
          class="input-light py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>

        <button
          type="button"
          onclick={loadInquiries}
          class="btn-secondary py-2 px-4 text-sm"
        >
          <RefreshCw class="w-4 h-4" />
          Refresh
        </button>
      </div>
    </div>

    {#if error}
      <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm">{error}</div>
    {/if}

    {#if loading}
      <div class="space-y-4">
        {#each [1, 2, 3] as _}
          <div class="h-28 rounded-xl bg-white border border-gray-100 animate-pulse"></div>
        {/each}
      </div>
    {:else if inquiries.length === 0}
      <div class="bg-white border border-gray-200 rounded-2xl p-12 text-center">
        <CheckCircle2 class="w-10 h-10 text-[#1B4332]/40 mx-auto mb-3" />
        <h2 class="text-lg font-medium text-gray-900 mb-1">No inquiries yet</h2>
        <p class="text-sm text-gray-500">Submit the Contact Us form on the homepage to see entries persisted in SQLite.</p>
      </div>
    {:else}
      <div class="space-y-4">
        {#each inquiries as item (item.id)}
          <div class="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
              <div class="space-y-2 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-medium text-gray-900 text-lg">{item.subject}</span>
                  {#if item.vertical}
                    <span class="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#1B4332]/10 text-[#1B4332]">
                      {item.vertical}
                    </span>
                  {/if}
                  {#if item.product_title}
                    <span class="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#D4A373]/20 text-gray-800">
                      Product: {item.product_title}
                    </span>
                  {/if}
                </div>

                <p class="text-gray-600 text-sm leading-relaxed">{item.message}</p>

                <div class="flex flex-wrap items-center gap-4 text-xs text-gray-500 pt-2">
                  <span class="font-medium text-gray-700">{item.name}</span>
                  <a href={`mailto:${item.email}`} class="inline-flex items-center gap-1 hover:text-[#1B4332]">
                    <Mail class="w-3.5 h-3.5" />
                    {item.email}
                  </a>
                  {#if item.phone}
                    <a href={`tel:${item.phone}`} class="inline-flex items-center gap-1 hover:text-[#1B4332]">
                      <Phone class="w-3.5 h-3.5" />
                      {item.phone}
                    </a>
                  {/if}
                  <span class="inline-flex items-center gap-1">
                    <Clock class="w-3.5 h-3.5" />
                    {item.created_at}
                  </span>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <select
                  value={item.status}
                  onchange={(e) =>
                    updateStatus(item.id, (e.currentTarget as HTMLSelectElement).value as 'new' | 'in_progress' | 'resolved')
                  }
                  class="input-light py-1.5 px-3 text-xs font-medium"
                >
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>

                <button
                  type="button"
                  onclick={() => deleteInquiry(item.id)}
                  class="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                  aria-label="Delete inquiry"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>
