import './bootstrap';
import { createApp } from 'vue';
import App from './App.vue';

const root = document.getElementById('app');

if (root) {
    createApp(App, { name: root.dataset.appName }).mount(root);
}
