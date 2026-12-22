<script setup lang="ts">
import { BryntumDemoHeader } from '@bryntum/core-vue-community';
import { BryntumScheduler } from '@bryntum/scheduler-vue-community';
import { schedulerProps } from './DemoConfig';
</script>

<template>
    <!-- BryntumDemoHeader component is used for Bryntum example styling only and can be removed -->
    <bryntum-demo-header />
    <bryntum-scheduler v-bind="schedulerProps" />
</template>

<style lang="scss">
@use "./App.scss";
</style>
