<script setup>
import LayoutAdmin from '@/components/layout/LayoutAdmin.vue'
import UiLoader from '@/ui/UiLoader.vue'
import FeatherIcon from '@/ui/FeatherIcon.vue'
import UiButton from '@/ui/UiButton.vue'
import UiModal from '@/ui/UiModal.vue'
import UiInput from '@/ui/UiInput.vue'
import UiSelect from '@/ui/UiSelect.vue'
import TimeLeftcell from '@/components/partials/TimeLeftcell.vue'

import { useMemberStore } from '@/stores/member'
import { storeToRefs } from 'pinia'
import { onMounted, ref, watch } from 'vue'
import { useModal } from '@/stores/modal'

const modalAdd = useModal()
const modalDel = useModal()
const memberStore = useMemberStore()
const { members, loading, searchTerm } = storeToRefs(memberStore)

const membershipOpt = [
  { label: 'Beginner', value: 3 },
  { label: 'Pro', value: 6 },
  { label: 'Expert', value: 12 },
]

const dataMember = ref({
  name: '',
  email: '',
  phone: '',
  address: '',
  membership: 'beginer',
  startDate: '',
})

const resetDataMember = () => {
  dataMember.value = {
    name: '',
    email: '',
    phone: '',
    address: '',
    membership: 'Beginer',
    startDate: '',
  }
}
const editId = ref(null)
const delId = ref(null)

onMounted(async () => {
  await memberStore.fetchMembers({ reset: true })
})

watch(
  () => memberStore.searchTerm,
  () => {
    memberStore.fetchMembers({ reset: true })
  }
)

watch(
  () => memberStore.sortByExpiry,
  () => {
    memberStore.fetchMembers({ reset: true })
  }
)

const openAdd = () => {
  editId.value = null
  dataMember.value = {
    name: '',
    email: '',
    phone: '',
    address: '',
    membership: 'beginer',
    startDate: '',
  }
  console.log('open add member modal')
  modalAdd.toggle()
}

const openEdit = (member) => {
  editId.value = member.id
  dataMember.value = { ...member }
  modalAdd.toggle()
}

const openDelete = (id) => {
  delId.value = id
  modalDel.toggle()
}

const confirmDelete = async () => {
  await memberStore.deleteMember(delId.value)
  modalDel.toggle()
  delId.value = null
}

const submitMember = async () => {
  const payload = { ...dataMember.value }
  if (editId.value) {
    console.log('update member with id:', editId.value, payload)
    await memberStore.updateMember(editId.value, payload)
  } else {
    console.log('create new member:', payload)
    await memberStore.createMember(payload)
  }
  resetDataMember()
  modalAdd.toggle()
}
</script>

<template>
  <ui-modal :isOpen="modalDel.isOpen.value" title="Delete Confirmation" @close="modalDel.toggle">
    <p class="text-md">Are you sure want to delete this member?</p>
    <div class="flex items-center justify-end gap-2 mt-4">
      <ui-button @onClick="modalDel.toggle" variant="outline">Cancel</ui-button>
      <ui-button @onClick="confirmDelete" variant="danger">Delete</ui-button>
    </div>
  </ui-modal>
  <ui-modal
    :isOpen="modalAdd.isOpen.value"
    :title="editId ? 'Edit Member' : 'Add New Member'"
    @close="modalAdd.toggle()"
  >
    <form @submit.prevent="submitMember" class="space-y-4">
      <ui-input type="text" v-model="dataMember.name" label="Name" id="name" />
      <ui-input type="email" v-model="dataMember.email" label="Email" id="email" />
      <ui-input type="text" v-model="dataMember.phone" label="Phone" id="phone" />
      <ui-input type="text" v-model="dataMember.address" label="Address" id="address" />
      <ui-select
        v-model="dataMember.membership"
        :options="membershipOpt"
        label="Membership Pack"
        placeholder="Select Package"
      />
      <ui-input type="date" v-model="dataMember.startDate" label="Start Date" id="startDate" />
      <div class="flex items-center justify-end gap-2 mt-4">
        <ui-button @onClick="modalAdd.toggle()" variant="outline">Cancel</ui-button>
        <ui-button type="submit">
          {{ editId ? 'Update' : 'Add' }}
        </ui-button>
      </div>
    </form>
  </ui-modal>
  <layout-admin>
    <!-- HEADER -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-6">
      <h2 class="text-2xl font-bold">Members</h2>
      <ui-button @onClick="openAdd">+ Add Member</ui-button>
    </div>
    <!-- search -->
    <div class="flex items-center gap-2 mb-4">
      <div class="relative w-full md:w-1/3">
        <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
          <feather-icon icon="search" classes="w-4 h-4" />
        </span>
        <input
          v-model="memberStore.searchTerm"
          type="text"
          placeholder="Search members..."
          class="pl-9 pr-3 py-2 w-full border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
      <label class="flex items-center gap-2">
        <input type="checkbox" v-model="memberStore.sortByExpiry" />
        <span>Sort </span>
      </label>
    </div>
    <!-- table content -->
    <div class="overflow-x-auto bg-light-surface dark:bg-dark-surface rounded-lg shadow">
      <table class="min-w-full text-sm">
        <thead>
          <tr class="bg-surface dark:bg-dark-surface">
            <th class="p-3 text-left">Name</th>
            <th class="p-3 text-left">Email</th>
            <th class="p-3 text-left">Phone</th>
            <th class="p-3 text-left">Address</th>
            <th class="p-3 text-left">Membership</th>
            <th class="p-3 text-left">Join At</th>
            <th class="p-3 text-left">Time Left</th>
            <th class="p-3 text-left">Option</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="7" class="p-6 text-center">
              <ui-loader />
            </td>
          </tr>
          <tr v-else-if="!members.length">
            <td colspan="7" class="p-6 text-center">No members found.</td>
          </tr>
          <tr
            v-else
            v-for="member in members"
            :key="member.id"
            class="border-t hover:bg-light-overlay dark:bg-dark-overlay transition"
          >
            <td class="p-3">{{ member.name }}</td>
            <td class="p-3">{{ member.email }}</td>
            <td class="p-3">{{ member.phone }}</td>
            <td class="p-3">{{ member.address }}</td>
            <td class="p-3">{{ member.membership }}</td>
            <td class="p-3">{{ member.startDate }}</td>
            <td class="p-3">
              <time-leftcell :startDate="member.startDate" :membership="member.membership" />
            </td>
            <td class="p-3 flex gap-2">
              <ui-button @onClick="openEdit(member)" size="sm">
                <feather-icon icon="edit" classes="h-4 w-4" />
              </ui-button>
              <ui-button @onClick="openDelete(member.id)" size="sm" variant="danger">
                <feather-icon icon="trash" classes="w-4 h-4" />
              </ui-button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </layout-admin>
</template>