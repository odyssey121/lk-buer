<script setup>
import { computed, ref } from 'vue';
import order from '../data/order.json';

const stages = [
    { label: 'Получена', title: 'Заявка получена', count: 0, next: 'Компания получила все 10 позиций и приступит к подбору. Проверьте перечень ниже. Ответ от вас пока не требуется.' },
    { label: 'Подбор', title: 'Есть первые предложения', count: 3, next: 'Сравните первые три предложения со своим запросом. По остальным семи позициям компания уточняет цены и сроки.' },
    { label: 'Счёт готов', title: 'Готов счёт по 9 позициям', count: order.processedCount, next: 'Скачайте счёт и сверьте товары. По тройнику DN160/110 компания уточняет предложение — итог заявки может измениться.' },
];
const selected = ref(2);
const stage = computed(() => stages[selected.value]);
const priced = computed(() => order.items.slice(0, stage.value.count));
const total = computed(() => priced.value.reduce((sum, item) => sum + item.quantity * item.unitPriceKopecks, 0));
const currency = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 0 });
const money = kopecks => currency.format(kopecks / 100);
const invoiceUrl = './materials/' + order.invoice.filename;
</script>

<template>
    <header class="bg-white border-b border-slate-200">
        <div class="shell flex items-center justify-between py-5">
            <span class="flex items-center gap-3 font-bold"><span aria-hidden="true" class="rounded-lg bg-blue-700 px-3 py-1 text-xl text-white">К</span> Кабинет покупателя</span>
            <span class="text-sm text-slate-600">Мои заявки</span>
        </div>
    </header>
    <main class="shell py-8 sm:py-12">
        <div class="flex flex-wrap items-start justify-between gap-5">
            <div><h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">Заявка № {{ order.number }}</h1>
                <details class="mt-3 text-sm text-slate-700"><summary class="cursor-pointer">{{ order.payer.name }} · Реквизиты</summary>
                    <p class="mt-2">ИНН {{ order.payer.inn }} · КПП {{ order.payer.kpp }}</p><p>{{ order.payer.address }}</p><p>{{ order.payer.email }}</p>
                </details>
            </div>
            <label class="text-xs font-medium text-slate-600">Просмотр этапа
                <select v-model="selected" class="ml-2 rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-900">
                    <option v-for="(s,i) in stages" :key="s.label" :value="i">{{ s.label }}</option>
                </select>
            </label>
        </div>
        <section aria-live="polite" class="mt-7 grid overflow-hidden rounded-2xl bg-slate-900 text-white md:grid-cols-[1.65fr_1fr]">
            <div class="p-6 sm:p-8">
                <ol class="flex flex-wrap gap-3 text-xs"><li v-for="(s,i) in stages" :key="s.label" :aria-current="i === selected ? 'step' : undefined" :class="i === selected ? 'font-bold text-white' : 'text-slate-300'">{{ i < selected ? '✓' : i + 1 }} · {{ s.label }}</li></ol>
                <h2 class="mt-7 text-3xl font-semibold tracking-tight">{{ stage.title }}</h2>
                <p class="mt-3 max-w-xl leading-relaxed text-slate-200">{{ stage.next }}</p>
            </div>
            <div class="bg-blue-800 p-6 sm:p-8">
                <p class="text-sm">Стоимость подобранных позиций</p>
                <p class="mt-1 text-4xl font-semibold tabular-nums">{{ priced.length ? money(total) : 'Уточняется' }}</p>
                <p class="mt-2 text-sm">В расчёте {{ priced.length }} из {{ order.items.length }} позиций</p>
                <template v-if="selected === 2"><a :href="invoiceUrl" :download="order.invoice.filename" class="mt-5 block rounded-lg bg-white py-3 text-center font-semibold text-blue-900 hover:bg-blue-50">Скачать счёт · PDF ↓</a>
                    <p class="mt-3 text-xs">№ {{ order.invoice.number }} · Не оплачен<br>Счёт носит информационный характер. Не для оплаты.</p>
                </template>
            </div>
        </section>
        <h2 class="mb-4 mt-9 text-2xl font-semibold">Состав заявки</h2>
        <ul class="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <li v-for="(item,i) in order.items" :key="item.id" class="grid gap-2 border-b border-slate-200 px-4 py-3 text-sm leading-snug last:border-0 md:grid-cols-[1fr_1.2fr_.8fr] md:gap-5 md:py-2.5">
                <div><p class="caption">Вы запросили · {{ item.quantity }} {{ item.unit }}</p><p>{{ item.clientName }}</p></div>
                <div class="border-l-2 border-blue-200 pl-3"><p class="caption">Предложение поставщика</p>
                    <template v-if="i < priced.length"><p class="font-medium">{{ item.supplierName }}</p><p class="mt-0.5 text-xs leading-snug text-slate-600">{{ item.supplierSku }} · Отгрузка: {{ item.shippingEta }}</p></template>
                    <p v-else class="font-medium text-amber-800">Ожидает подбора</p>
                </div>
                <div class="md:text-right"><template v-if="i < priced.length"><p class="caption">Сумма позиции</p><p class="font-semibold tabular-nums">{{ money(item.quantity * item.unitPriceKopecks) }}</p><p class="text-sm text-slate-600">{{ item.quantity }} {{ item.unit }} × {{ money(item.unitPriceKopecks) }}</p></template>
                    <p v-else class="text-sm text-slate-600">Цена уточняется. В текущую стоимость не входит.</p>
                </div>
            </li>
        </ul>
    </main>
</template>
