import supabase from '@/plugins/supabase'

class ChatService {

    async listChats() {
        try {
            const { data, error } = await supabase
                .from('chats')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error

            return data
        } catch (error) {
            console.log('Error in chats {GET}', error)
            throw error
        }
    }

    async getChatById(id) {
        try {
            const { data, error } = await supabase
                .from('chats')
                .select('*')
                .eq('id', id)
                .single()

            if (error) throw error

            return data
        } catch (error) {
            console.log('Error in chat {GET}', error)
            throw error
        }
    }

    async createChat(payload) {
        try {
            const { data, error } = await supabase
                .from('chats')
                .insert(payload)
                .select()
                .single()

            if (error) throw error

            return data
        } catch (error) {
            console.log('Error in chat {POST}', error)
            throw error
        }
    }

    async updateChat(id, payload) {
        try {
            const { data, error } = await supabase
                .from('chats')
                .update(payload)
                .eq('id', id)
                .select()
                .single()

            if (error) throw error

            return data
        } catch (error) {
            console.log('Error in chat {PUT}', error)
            throw error
        }
    }

    async deleteChat(id) {
        try {
            const { error } = await supabase
                .from('chats')
                .delete()
                .eq('id', id)

            if (error) throw error

            return true
        } catch (error) {
            console.log('Error in chat {DELETE}', error)
            throw error
        }
    }
}

export default new ChatService()