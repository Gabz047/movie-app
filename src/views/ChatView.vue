<script setup>
import { ChatSideBar, ChatWindow } from '@/components/index';
import Header from '@/components/layouts/header/Header.vue';
</script>

<template>
  <div class="h-screen w-screen overflow-hidden flex flex-col bg-[#0B0B0B]">
    <header class="w-full z-50 backdrop-blur-md bg-[#0B0B0B]/40 shrink-0">
      <Header />
    </header>

    <!-- esse é o único container que deve rolar -->
    <div class="flex-1 overflow-y-auto flex">
      <ChatWindow />
    </div>
  </div>
</template>