<script setup>
defineProps({
    name: {
        type: String,
        required: true,
    },
});
</script>

<template>
    <main class="mx-auto max-w-4xl p-8">
        <h1 class="text-3xl font-semibold">{{ name }}</h1>
    </main>
</template>
