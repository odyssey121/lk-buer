import order from '../data/order.json';
import finalOffer from '../data/final-offer.json';

export const orderLabels = {
    received: 'Заявка получена', processing: 'Подбираем товары',
    clarification_required: 'Нужны уточнения', confirmed: 'Заявка подтверждена',
    rejected: 'Не удалось подтвердить', cancelled: 'Заявка отменена',
};
export const paymentLabels = {
    unavailable: 'Оплата пока недоступна', awaiting_payment: 'Ожидает оплаты',
    processing: 'Оплата обрабатывается', paid: 'Оплачено', failed: 'Не удалось оплатить',
    refund_pending: 'Ожидается возврат', refunded: 'Деньги возвращены', not_required: 'Оплата не требуется',
};
export const itemLabels = {
    pending: 'Ожидает подбора', matched: 'Подобрана', alternative: 'Предложен аналог',
    clarification_required: 'Требуется уточнение', unavailable: 'Не удалось подобрать',
};

function snapshot(label, orderStatus, paymentStatus, items, steps, message) {
    return { label, orderStatus, paymentStatus, items, steps, message };
}
const picking = ['Завершён', 'Текущий', 'Предстоящий'];
const complete = ['Завершён', 'Завершён', 'Завершён'];
const interrupted = ['Завершён', 'Прерван', 'Предстоящий'];
function confirmed(label, paymentStatus) {
    return snapshot(label, 'confirmed', paymentStatus, 'all', complete, 'Подбор завершён. Стоимость и условия поставки подтверждены.');
}

export const scenarios = {
    received: snapshot('Заявка получена', 'received', 'unavailable', 'none', ['Текущий', 'Предстоящий', 'Предстоящий'], 'Мы получили вашу заявку и скоро приступим к подбору товаров.'),
    picking: snapshot('Подбор товаров — 9 из 10', 'processing', 'unavailable', 'partial', picking, 'Проверяем наличие товаров, уточняем цены и сроки отгрузки. От вас пока ничего не требуется.'),
    clarify: snapshot('Требуются уточнения от покупателя', 'clarification_required', 'unavailable', 'clarify', ['Завершён', 'Ожидает действия покупателя', 'Предстоящий'], 'Для продолжения обработки необходимо уточнить информацию по заявке.'),
    review: snapshot('Все товары подобраны, идёт проверка', 'processing', 'unavailable', 'all', picking, 'Все товары подобраны. Проверяем стоимость и условия поставки. От вас пока ничего не требуется.'),
    confirmed: confirmed('Заявка подтверждена, ожидается оплата', 'awaiting_payment'),
    paying: confirmed('Оплата обрабатывается', 'processing'),
    paid: confirmed('Заявка оплачена', 'paid'),
    failed: confirmed('Ошибка оплаты', 'failed'),
    rejected: snapshot('Заявка отклонена', 'rejected', 'not_required', 'rejected', interrupted, 'Поставщики не смогли предложить тройник к требуемому сроку. Можно направить новую заявку с другой датой отгрузки или согласовать замену с менеджером.'),
    cancelled: snapshot('Заявка отменена', 'cancelled', 'not_required', 'partial', interrupted, 'Обработка прекращена во время подбора. Если товары снова понадобятся, направьте новую заявку.'),
    returning: snapshot('Ожидается возврат', 'cancelled', 'refund_pending', 'all', complete, 'Заявка отменена после подтверждения и оплаты. Возврат оформлен. Дождитесь зачисления средств.'),
    returned: snapshot('Деньги возвращены', 'cancelled', 'refunded', 'all', complete, 'Заявка отменена после подтверждения и оплаты. Возврат завершён. Проверьте зачисление средств.'),
};
const allowedTransitions = {
    received: ['processing', 'cancelled'],
    processing: ['clarification_required', 'confirmed', 'rejected', 'cancelled'],
    clarification_required: ['processing', 'cancelled'],
};
export function canTransition(from, to) {
    return allowedTransitions[from]?.includes(to) ?? false;
}

export function itemsFor(mode) {
    return order.items.map(item => {
        if (mode === 'none') return { ...item, status: 'pending', supplierName: null, supplierSku: null, unitPriceKopecks: null, lineTotalKopecks: null, shippingEta: null };
        if (item.id !== finalOffer.id) return item;
        if (mode === 'all') return { ...item, ...finalOffer, originalQuantity: item.quantity, lineTotalKopecks: finalOffer.quantity * finalOffer.unitPriceKopecks };
        if (mode === 'clarify') return { ...item, status: 'clarification_required' };
        if (mode === 'rejected') return { ...item, status: 'unavailable' };
        return item;
    });
}
export function hasOffer(item) {
    return ['matched', 'alternative'].includes(item.status) && item.unitPriceKopecks !== null;
}
export function amount(item) {
    return hasOffer(item) ? item.quantity * item.unitPriceKopecks : null;
}
const format = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 0 });
export function money(value) {
    return value === null ? '—' : format.format(value / 100);
}
