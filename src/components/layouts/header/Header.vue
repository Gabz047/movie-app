<script setup>
import { SearchBar } from '@/components';
import router from '@/router';
import { useUiStore } from '@/stores';

const uiStore = useUiStore();

const props = defineProps({
  floating: {
    type: Boolean,
    default: false
  }
});

const emits = defineEmits(['search']);

const getSearch = (data) => {
  emits('search', data);
};
</script>

<template>
  <header
    class="w-full flex justify-between p-5"
    :class="floating ? 'absolute z-[99999]' : 'relative z-10'"
  >
    <div @click="router.push('/')" class="w-44 h-16 relative cursor-pointer rounded-2xl">
      <img class="w-full h-full object-cover absolute" src="@/assets/images/icons/cinemapIcon.png" alt="">
    </div>

    <div class="flex items-center gap-2 mr-2">
      <SearchBar @search="getSearch" class="right-5" />
      <span
        @click="uiStore.toggleChatSidebar"
        :class="uiStore.chatSidebarOpen ? 'mdi-close text-[#FBDA58]' : 'mdi-menu text-white'"
        class="mdi text-3xl px-3 py-1 rounded bg-[#151515] cursor-pointer duration-200 active:bg-[rgb(39,39,39)]"
      ></span>
    </div>
  </header>
</template>