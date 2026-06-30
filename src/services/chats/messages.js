import supabase from '@/plugins/supabase'

class MessageService {

    async listMessages(chatId) {
        try {

            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .eq('chat_id', chatId)
                .order('created_at', { ascending: true })

            if (error) throw error

            return data

        } catch (error) {
            console.log('Error in messages {GET}', error)
            throw error
        }
    }

    async getMessageById(id) {
        try {

            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .eq('id', id)
                .single()

            if (error) throw error

            return data

        } catch (error) {
            console.log('Error in message {GET}', error)
            throw error
        }
    }

    async createMessage(payload) {
        try {

            const { data, error } = await supabase
                .from('messages')
                .insert(payload)
                .select()
                .single()

            if (error) throw error

            return data

        } catch (error) {
            console.log('Error in message {POST}', error)
            throw error
        }
    }

    async updateMessage(id, payload) {
        try {

            const { data, error } = await supabase
                .from('messages')
                .update(payload)
                .eq('id', id)
                .select()
                .single()

            if (error) throw error

            return data

        } catch (error) {
            console.log('Error in message {PUT}', error)
            throw error
        }
    }

    async deleteMessage(id) {
        try {

            const { error } = await supabase
                .from('messages')
                .delete()
                .eq('id', id)

            if (error) throw error

            return true

        } catch (error) {
            console.log('Error in message {DELETE}', error)
            throw error
        }
    }
}

export default new MessageService()