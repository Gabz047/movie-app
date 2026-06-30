<script setup>
import router from '@/router';
import { useChatStore, useMessageStore, useUiStore } from '@/stores';
import { useRoute } from 'vue-router';
import { onMounted } from 'vue';

const chatStore = useChatStore();
const messageStore = useMessageStore();
const uiStore = useUiStore();
const route = useRoute();

onMounted(async () => {
  if (chatStore.chats.length === 0) {
    await chatStore.listChats();
  }
});

const openChat = async (chat) => {
  chatStore.state.selectedChat = chat
  messageStore.clearMessages()
  uiStore.closeChatSidebar()
  router.push(`/chat/${chat.id}`)
};

const newChat = async () => {
  const created = await chatStore.createChat({
    name: `Novo chat: ${chatStore.chats.length + 1}`,
  })
  messageStore.clearMessages()
  uiStore.closeChatSidebar()
  if (created?.id) {
    router.push(`/chat/${created.id}`)
  }
};
</script>

<template>
  <transition name="slide">
    <aside
      v-if="uiStore.chatSidebarOpen"
      class="fixed top-0 right-0 h-screen w-80 bg-[#151515] flex flex-col z-[999999] shadow-2xl"
    >
      <div class="flex items-center justify-between px-4 py-4 border-b border-[#272727]">
        <p class="text-white text-lg font-semibold">Meus chats</p>
        <span
          @click="uiStore.closeChatSidebar"
          class="mdi mdi-close text-white text-2xl cursor-pointer duration-200 active:scale-90"
        ></span>
      </div>

      <div class="p-4 border-b border-[#272727]">
        <button
          @click="newChat"
          class="w-full flex items-center justify-center gap-2 bg-[#FBDA58] text-black font-semibold py-2 rounded-xl duration-200 active:scale-[0.98]"
        >
          <span class="mdi mdi-plus text-xl"></span>
          Novo chat
        </button>
      </div>

      <div class="flex-1 overflow-y-auto flex flex-col py-2">
        <p
          v-if="chatStore.loading"
          class="text-[#FBDA58] text-center text-sm py-5 loading"
        >
          Carregando<span class="dots"></span>
        </p>

        <p
          v-else-if="chatStore.chats.length === 0"
          class="text-slate-400 text-center text-sm py-5"
        >
          Nenhum chat ainda
        </p>

        <div
          v-for="chat in chatStore.chats"
          :key="chat.id"
          @click="openChat(chat)"
          :class="route.params.id == chat.id ? 'bg-[rgb(39,39,39)] text-[#FBDA58]' : 'text-white hover:bg-[rgb(39,39,39)]'"
          class="mx-2 px-3 py-3 rounded-xl cursor-pointer duration-200 flex items-center gap-3 truncate"
        >
          <span class="mdi mdi-chat-outline text-lg shrink-0"></span>
          <span class="truncate text-sm">{{ chat.name || 'Chat sem título' }}</span>
        </div>
      </div>
    </aside>
  </transition>

  <!-- overlay escuro atrás do drawer -->
  <transition name="fade">
    <div
      v-if="uiStore.chatSidebarOpen"
      @click="uiStore.closeChatSidebar"
      class="fixed inset-0 bg-black/50 z-[999998]"
    ></div>
  </transition>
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

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.25s ease;
}
.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>