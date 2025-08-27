import { Dialog } from '@mui/material';
import { useTranslation } from '../../i18n/provider';

export default function TicketPostponedSelectorDialog({ openDialog = false, onClose, onSelectPostponedBy, isLoading = false }) {
    const tl = useTranslation();
    return (
        <Dialog onClose={onClose} open={openDialog}>
            <div className="flex flex-col overflow-y-scroll rounded-md bg-white text-xl p-6">
                <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="col-span-2 text-2xl font-bold mb-3">
                        {tl("Who postponed the ticket?")} 
                    </div>
                    <a
                        onClick={() => !isLoading && onSelectPostponedBy('client')}
                        className={`col-span-2 md:col-span-1 border-gray-500 text-gray-500 font-bold border-2 rounded-full py-3 px-6 transition-all ${
                            isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-500 hover:text-white cursor-pointer'
                        }`}>
                        {tl("Reported by customer")}👨🏻‍💼 {isLoading && '⏳'}
                    </a>
                    <a
                        onClick={() => !isLoading && onSelectPostponedBy('support')}
                        className={`col-span-2 md:col-span-1 border-gray-500 text-gray-500 font-bold border-2 rounded-full py-3 px-6 transition-all ${
                            isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-500 hover:text-white cursor-pointer'
                        }`}>
                        {tl("Reported by support")}🎧 {isLoading && '⏳'}
                    </a>
                    <a
                        onClick={() => !isLoading && onSelectPostponedBy('technical')}
                        className={`col-span-2 md:col-span-1 border-gray-500 text-gray-500 font-bold border-2 rounded-full py-3 px-6 transition-all ${
                            isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-500 hover:text-white cursor-pointer'
                        }`}>
                        {tl("Technical issue")}🔧 {isLoading && '⏳'}
                    </a>
                    <a
                        onClick={() => !isLoading && onSelectPostponedBy('system')}
                        className={`col-span-2 md:col-span-1 border-gray-500 text-gray-500 font-bold border-2 rounded-full py-3 px-6 transition-all ${
                            isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-500 hover:text-white cursor-pointer'
                        }`}>
                        {tl("System")}⚙️ {isLoading && '⏳'}
                    </a>
                </div>
            </div>
        </Dialog>
    );
}