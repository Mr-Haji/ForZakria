// import { Fragment, useState } from 'react';
// import { Combobox } from '@headlessui/react';
// import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/20/solid';

// // A generic utility function for combining class names
// function classNames(...classes) {
//   return classes.filter(Boolean).join(' ');
// }


// export default function SCombobox({
//   options,
//   value,
//   onValueChange,
//   placeholder,
//   loading = false,
// }) {
//   const [query, setQuery] = useState('');

//   // Filter the options based on the user's search query
//   const filteredOptions =
//     query === ''
//       ? options
//       : options.filter((option) =>
//           option.label.toLowerCase().includes(query.toLowerCase())
//         );

//   const selectedOption = options.find(option => option.value === value) || null;

//   return (
//     <Combobox value={selectedOption} onChange={onValueChange}>
//       {({ open }) => (
//         <div className="relative">
//           <Combobox.Button as="div" className="relative w-full cursor-default rounded-lg bg-white text-left shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-opacity-75 focus-visible:ring-offset-2 focus-visible:ring-offset-teal-300 sm:text-sm">
//             <Combobox.Input
//               className="w-full rounded-lg border-none py-2 pl-3 pr-10 text-sm leading-5 text-gray-900 focus:ring-0"
//               placeholder={placeholder}
//               displayValue={(option) => option?.label || ''}
//               onChange={(event) => setQuery(event.target.value)}
//               disabled={loading}
//             />
//             <div className="absolute inset-y-0 right-0 flex items-center pr-2">
//               {loading ? (
//                 // Simple loading indicator
//                 <svg className="animate-spin h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                 </svg>
//               ) : (
//                 <ChevronUpDownIcon
//                   className="h-5 w-5 text-gray-400"
//                   aria-hidden="true"
//                 />
//               )}
//             </div>
//           </Combobox.Button>
//           <Combobox.Options
//             className={classNames(
//               "absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm",
//               open ? '' : 'hidden'
//             )}
//           >
//             {filteredOptions.length === 0 && query !== '' ? (
//               <div className="relative cursor-default select-none py-2 px-4 text-gray-700">
//                 Nothing found.
//               </div>
//             ) : (
//               filteredOptions.map((option) => (
//                 <Combobox.Option
//                   key={option.value}
//                   className={({ active }) =>
//                     classNames(
//                       'relative cursor-default select-none py-2 pl-10 pr-4',
//                       active ? 'bg-indigo-600 text-white' : 'text-gray-900'
//                     )
//                   }
//                   value={option}
//                 >
//                   {({ selected, active }) => (
//                     <>
//                       <span
//                         className={classNames('block truncate', selected && 'font-medium')}
//                       >
//                         {option.label}
//                       </span>
//                       {selected ? (
//                         <span
//                           className={classNames(
//                             'absolute inset-y-0 left-0 flex items-center pl-3',
//                             active ? 'text-white' : 'text-indigo-600'
//                           )}
//                         >
//                           <CheckIcon className="h-5 w-5" aria-hidden="true" />
//                         </span>
//                       ) : null}
//                     </>
//                   )}
//                 </Combobox.Option>
//               ))
//             )}
//           </Combobox.Options>
//         </div>
//       )}
//     </Combobox>
//   );
// }
