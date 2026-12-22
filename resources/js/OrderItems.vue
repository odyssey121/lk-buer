<script setup>
import { computed, ref } from 'vue';
import { amount, hasOffer, itemLabels, money } from './order';

const props = defineProps(['items']);
const filter = ref('all');
const picked = computed(() => props.items.filter(hasOffer).length);
const percent = computed(() => Math.round(picked.value * 100 / props.items.length));
const groups = computed(() => [
    { key: 'all', label: 'Все', count: props.items.length },
    { key: 'offers', label: 'Подобраны', count: picked.value },
    ...Object.entries({ pending: 'Ожидают подбора', clarification_required: 'Требуют уточнения', unavailable: 'Недоступны' })
        .map(([key, label]) => ({ key, label, count: props.items.filter(i => i.status === key).length }))
        .filter(group => group.count),
]);
const visible = computed(() => props.items.filter(item => filter.value === 'all' || (filter.value === 'offers' ? hasOffer(item) : item.status === filter.value)));
</script>
<template>
    <section class="mt-8">
        <h2 class="text-2xl font-semibold">Состав заявки</h2>
        <div class="my-3 flex flex-wrap items-center gap-3 text-sm">
            <strong>Подобрано {{ picked }} из {{ items.length }} позиций</strong>
            <progress class="w-24 accent-blue-700" :value="percent" max="100" aria-label="Прогресс подбора"></progress>
            <span>{{ percent }}%</span>
        </div>
        <div class="mb-3 flex flex-wrap gap-2" aria-label="Фильтры позиций">
            <button v-for="group in groups" :key="group.key" :aria-pressed="filter === group.key" @click="filter = group.key"
                class="rounded-full border px-3 py-1 text-xs font-medium" :class="filter === group.key ? 'bg-slate-900 text-white' : 'border-slate-300 bg-white'">
                {{ group.label }} ({{ group.count }})
            </button>
        </div>
        <table class="items-table"><caption class="sr-only">Запрошенные товары и предложения поставщика</caption>
            <thead><tr><th>Запрошенный / предложенный товар</th><th>Количество</th><th>Цена за ед.</th><th>Сумма</th><th>Отгрузка</th></tr></thead>
            <tbody><tr v-for="item in visible" :key="item.id">
                <td><p class="text-xs text-slate-600">№ {{ item.id }} · Вы запросили: {{ item.clientName }}</p>
                    <p class="mt-1 font-semibold"><span class="sr-only">Предложение поставщика: </span>{{ item.supplierName || 'Предложение ещё не сформировано' }}</p>
                    <span class="text-xs font-medium" :class="item.status === 'matched' ? 'text-teal-800' : 'text-amber-800'">{{ itemLabels[item.status] }}</span>
                    <span v-if="item.supplierSku" class="text-xs text-slate-500"> · {{ item.supplierSku }}</span>
                </td>
                <td data-label="Количество">{{ item.quantity }} {{ item.unit }}<small v-if="item.originalQuantity" class="block text-slate-600">Уточнено, ранее {{ item.originalQuantity }} {{ item.unit }}</small></td>
                <td data-label="Цена за ед.">{{ money(item.unitPriceKopecks) }}</td>
                <td data-label="Сумма" class="font-semibold">{{ money(amount(item)) }}</td>
                <td data-label="Отгрузка">{{ item.shippingEta || 'Не определён' }}</td>
            </tr></tbody>
        </table>
        <p v-if="!visible.length" class="p-3 text-sm">Подобранных товаров пока нет.</p>
    </section>
</template>
