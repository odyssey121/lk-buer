<script setup>
import { computed, onBeforeUnmount, ref } from 'vue';
import order from '../data/order.json';
import OrderItems from './OrderItems.vue';
import { amount, canTransition, hasOffer, itemsFor, money, orderLabels, paymentLabels, scenarios } from './order';

const active = ref('picking');
const answer = ref('');
const notice = ref('');
let timer;
const state = computed(() => scenarios[active.value]);
const items = computed(() => itemsFor(state.value.items));
const offers = computed(() => items.value.filter(hasOffer));
const total = computed(() => offers.value.reduce((sum, item) => sum + amount(item), 0));
const historical = computed(() => ['cancelled', 'rejected'].includes(state.value.orderStatus));
const finalPrice = computed(() => state.value.orderStatus === 'confirmed' || ['refund_pending', 'refunded'].includes(state.value.paymentStatus));
const document = computed(() => {
    if (finalPrice.value) return { filename: 'invoice-final.pdf', title: 'Скачать итоговый счёт', value: total.value };
    if (offers.value.length && !historical.value) {
        return { filename: order.invoice.filename, title: state.value.items === 'all' ? 'Скачать предварительный счёт по 9 позициям' : 'Скачать предварительный счёт', value: order.items.filter(hasOffer).reduce((sum, item) => sum + amount(item), 0) };
    }
    return null;
});
const steps = ['Получение заявки', 'Подбор товаров и проверка', 'Подтверждение заявки'];
const stepStyles = {
    'Завершён': 'border-teal-300 text-teal-200', 'Текущий': 'border-blue-300 text-white',
    'Предстоящий': 'border-slate-600 text-slate-300', 'Прерван': 'border-orange-300 text-orange-200',
    'Ожидает действия покупателя': 'border-amber-300 text-amber-200',
};
const paymentText = {
    unavailable: 'Перейти к оплате можно после подтверждения заявки.',
    awaiting_payment: 'Проверьте итоговый счёт и перейдите к имитации оплаты.',
    processing: 'Платёж принят в обработку. Повторно отправлять его не требуется.',
    paid: 'Платёж получен. Ориентируйтесь на сроки отгрузки в составе заявки.',
    failed: 'Платёж не прошёл. Подтверждённые цены сохранены. Попробуйте ещё раз.',
    not_required: 'По этой заявке платить не требуется.',
    refund_pending: 'Возврат ранее оплаченной суммы оформлен.',
    refunded: 'Ранее оплаченная сумма возвращена.',
};
function selectScenario(key) {
    clearTimeout(timer);
    active.value = key;
    answer.value = '';
    notice.value = '';
}
function submitAnswer() {
    if (!answer.value.trim() || !canTransition(state.value.orderStatus, 'processing')) return;
    const submitted = answer.value.trim();
    selectScenario('picking');
    notice.value = 'Ответ получен: «' + submitted + '». Компания продолжает подбор.';
}
function pay() {
    if (!['awaiting_payment', 'failed'].includes(state.value.paymentStatus)) return;
    selectScenario('paying');
    timer = setTimeout(() => selectScenario('paid'), 1800);
}
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <header class="border-b border-slate-200 bg-white"><div class="shell flex items-center justify-between py-5">
        <span class="flex items-center gap-3 font-bold"><span aria-hidden="true" class="rounded-lg bg-blue-700 px-3 py-1 text-xl text-white">К</span>Кабинет покупателя</span>
        <span class="text-sm text-slate-600">Мои заявки</span>
    </div></header>
    <main class="shell py-8">
        <details class="mb-6 rounded-xl border border-dashed border-slate-300 px-4 py-2 text-sm text-slate-700">
            <summary class="cursor-pointer font-medium">Просмотр сценариев</summary>
            <label class="mt-3 block">Состояние прототипа
                <select class="mt-1 block w-full max-w-md rounded-lg border border-slate-300 bg-white p-2" :value="active" @change="selectScenario($event.target.value)">
                    <option v-for="(scenario,key) in scenarios" :key="key" :value="key">{{ scenario.label }}</option>
                </select>
            </label>
        </details>
        <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">Заявка № {{ order.number }}</h1>
        <details class="mt-2 text-sm text-slate-700"><summary class="cursor-pointer">{{ order.payer.name }} · Реквизиты</summary>
            <p class="mt-2">ИНН {{ order.payer.inn }} · КПП {{ order.payer.kpp }}</p><p>{{ order.payer.address }}</p><p>{{ order.payer.email }}</p>
        </details>

        <div class="mt-6 grid items-start gap-4 lg:grid-cols-[1.55fr_1fr]">
            <section class="rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
                <h2 class="text-sm text-slate-300">Обработка заявки</h2>
                <p class="mt-2 text-3xl font-semibold">{{ orderLabels[state.orderStatus] }}</p>
                <p class="mt-3 leading-relaxed text-slate-200">{{ state.message }}</p>
                <ol class="mt-5 grid gap-2 sm:grid-cols-3">
                    <li v-for="(step,i) in steps" :key="step" class="border-l-2 pl-3 sm:border-t-2 sm:border-l-0 sm:pt-2 sm:pl-0" :class="stepStyles[state.steps[i]]">
                        <p class="text-sm font-semibold">{{ step }}</p><small>{{ state.steps[i] }}</small>
                    </li>
                </ol>
                <form v-if="state.orderStatus === 'clarification_required'" class="mt-6" @submit.prevent="submitAnswer">
                    <label class="block">Уточните количество тройников DN160/110: оставить 4 шт. или требуется 5 шт.?
                        <textarea v-model="answer" required rows="2" class="mt-2 block w-full rounded-lg bg-white p-3 text-slate-900"></textarea>
                    </label>
                    <button class="mt-2 rounded-lg bg-white px-4 py-2 font-semibold text-slate-900 disabled:opacity-50" :disabled="!answer.trim()">Отправить уточнение</button>
                </form>
                <p v-if="notice" role="status" class="mt-4 break-words text-teal-200">{{ notice }}</p>
            </section>
            <aside class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div class="bg-blue-800 p-5 text-white">
                    <h2 class="text-sm">{{ finalPrice ? 'Итоговая стоимость' : historical ? 'Стоимость на момент прекращения обработки' : 'Предварительная стоимость' }}</h2>
                    <p class="mt-1 text-3xl font-semibold tabular-nums">{{ offers.length ? money(total) : 'Ещё не рассчитана' }}</p>
                    <p class="mt-2 text-sm">В сумму включены {{ offers.length }} из {{ items.length }} позиций.
                        <template v-if="!finalPrice && !historical">{{ state.items === 'all' ? 'Стоимость проверяет менеджер.' : 'Итоговая стоимость может измениться после завершения подбора.' }}</template>
                    </p>
                    <a v-if="document" class="mt-3 block rounded-lg bg-white px-3 py-2 text-center text-sm font-semibold text-blue-900" :href="'./materials/' + document.filename" :download="document.filename">{{ document.title }} · PDF</a>
                    <p v-if="document" class="mt-1 text-xs">{{ money(document.value) }} · Не для оплаты</p>
                </div>
                <section aria-live="polite" class="p-5">
                    <h2 class="caption">Оплата</h2><p class="font-semibold">{{ paymentLabels[state.paymentStatus] }}</p>
                    <p class="mt-1 text-sm text-slate-600">{{ paymentText[state.paymentStatus] }}</p>
                    <p v-if="['refund_pending','refunded'].includes(state.paymentStatus)" class="mt-1 text-sm">Сумма возврата: {{ money(total) }}</p>
                    <button v-if="['awaiting_payment','failed'].includes(state.paymentStatus)" class="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white" @click="pay">{{ state.paymentStatus === 'failed' ? 'Повторить оплату' : 'Перейти к оплате' }}</button>
                </section>
            </aside>
        </div>
        <OrderItems :key="active" :items="items" />
    </main>
</template>
