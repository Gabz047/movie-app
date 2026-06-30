<script setup>
import { useMessageStore, useChatStore } from '@/stores';
import { ref, onMounted, watch, nextTick } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const messageStore = useMessageStore();
const chatStore = useChatStore();

const input = ref('');
const scrollArea = ref(null);

const editingId = ref(null);
const editInput = ref('');

const scrollToBottom = async () => {
    await nextTick();
    if (scrollArea.value) {
        scrollArea.value.scrollTop = scrollArea.value.scrollHeight;
    }
};

const loadChat = async (chatId) => {
    if (!chatId) return
    await messageStore.listMessages(chatId)
    scrollToBottom()
};

onMounted(() => loadChat(route.params.id));

watch(() => route.params.id, (newId) => loadChat(newId));

const send = async () => {
    const text = input.value.trim();
    if (!text || messageStore.sending) return;

    input.value = '';
    scrollToBottom();

    try {
        await messageStore.sendMessage(route.params.id, text);
        scrollToBottom();
    } catch (error) {
        console.error('Erro ao enviar mensagem:', error);
    }
};

const onKeydown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        send();
    }
};

const startEdit = (message) => {
    editingId.value = message.id;
    editInput.value = message.content;
};

const cancelEdit = () => {
    editingId.value = null;
    editInput.value = '';
};

const confirmEdit = async (message) => {
    const text = editInput.value.trim();
    if (!text || messageStore.sending) return;

    editingId.value = null;

    try {
        await messageStore.editMessage(message, text);
        scrollToBottom();
    } catch (error) {
        console.error('Erro ao editar mensagem:', error);
    }
};

const onEditKeydown = (event, message) => {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        confirmEdit(message);
    } else if (event.key === 'Escape') {
        cancelEdit();
    }
};

const removeMessage = async (message) => {
    try {
        await messageStore.deleteMessagePair(message);
    } catch (error) {
        console.error('Erro ao apagar mensagem:', error);
    }
};
</script>

<template>
    <section class="flex-1 h-full flex flex-col bg-[#0B0B0B]">

        <!-- Header do chat -->
        <div class="px-6 py-4 border-b border-[#272727]">
            <p class="text-white text-lg font-semibold truncate">
                {{ chatStore.selectedChat?.name || 'Chat' }}
            </p>
        </div>

        <!-- Mensagens -->
        <div ref="scrollArea" class="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-4">
            <p v-if="messageStore.loading" class="text-[#FBDA58] text-center text-lg loading">
                Carregando<span class="dots"></span>
            </p>

            <p v-else-if="messageStore.messages.length === 0" class="text-slate-400 text-center text-sm mt-10">
                Envie uma mensagem para começar a conversa
            </p>

            <div v-for="message in messageStore.messages" :key="message.id"
                :class="!message.is_answer ? 'self-end items-end' : 'self-start items-start'"
                class="flex flex-col max-w-[70%] group">

                <!-- Modo edição -->
                <div v-if="editingId === message.id" class="w-full flex flex-col gap-2">
                    <textarea
                        v-model="editInput"
                        @keydown="onEditKeydown($event, message)"
                        rows="2"
                        class="bg-[#151515] text-white rounded-2xl px-4 py-3 outline-none resize-none w-full"
                    ></textarea>
                    <div class="flex gap-2 self-end">
                        <span @click="cancelEdit"
                            class="mdi mdi-close text-slate-400 text-xl cursor-pointer duration-200 active:scale-90"></span>
                        <span @click="confirmEdit(message)"
                            class="mdi mdi-check text-[#FBDA58] text-xl cursor-pointer duration-200 active:scale-90"></span>
                    </div>
                </div>

                <!-- Mensagem normal -->
                <div v-else class="flex items-end gap-2" :class="!message.is_answer ? 'flex-row' : 'flex-row-reverse self-start'">
                    <div :class="!message.is_answer ? 'bg-[#FBDA58] text-black' : 'bg-[#151515] text-white'"
                        class="px-4 py-3 rounded-2xl whitespace-pre-wrap break-words">
                        {{ message.content }}
                    </div>

                    <!-- Ações só aparecem em mensagens do usuário, no hover -->
                    <div v-if="!message.is_answer"
                        class="hidden group-hover:flex gap-1 shrink-0">
                        <span @click="startEdit(message)"
                            class="mdi mdi-pencil-outline text-slate-400 hover:text-[#FBDA58] text-lg cursor-pointer duration-200"></span>
                        <span @click="removeMessage(message)"
                            class="mdi mdi-trash-can-outline text-slate-400 hover:text-red-400 text-lg cursor-pointer duration-200"></span>
                    </div>
                </div>
            </div>

            <div v-if="messageStore.sending" class="self-start flex flex-col items-start max-w-[70%]">
                <div class="bg-[#151515] text-[#FBDA58] px-4 py-3 rounded-2xl loading">
                    Pensando<span class="dots"></span>
                </div>
            </div>
        </div>

        <!-- Input -->
        <div class="px-6 py-4 border-t border-[#272727]">
            <div class="flex items-end gap-3 bg-[#151515] rounded-2xl px-4 py-2">
                <textarea v-model="input" @keydown="onKeydown" rows="1" placeholder="Digite sua mensagem..."
                    class="flex-1 bg-transparent outline-none resize-none text-white placeholder-slate-500 py-2 max-h-32"></textarea>

                <span @click="send"
                    :class="input.trim() && !messageStore.sending ? 'text-[#FBDA58] cursor-pointer' : 'text-slate-600 cursor-not-allowed'"
                    class="mdi mdi-send text-2xl px-2 py-2 duration-200 active:scale-90"></span>
            </div>
        </div>
    </section>
</template>

<style scoped>
.loading .dots::after {
    content: '';
    display: inline-block;
    animation: loading-dots 1.5s infinite ease-in-out;
}

@keyframes loading-dots {
    0% { content: ''; }
    33% { content: '.'; }
    66% { content: '..'; }
    100% { content: '...'; }
}
</style>