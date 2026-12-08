import Select from 'react-select'

export default function CustomSelect({id, options, value, onChange, placeholder}) {
    const customStyles = {
        // 1. Le conteneur principal du sélecteur
        control: (base, state) => ({
            ...base,
            width: '100%',
            minHeight: 'auto',
            padding: '4px 8px', // S'additionne au valueContainer pour obtenir tes 12px
            borderRadius: 'var(--radius-ctrl, 10px)',
            backgroundColor: 'var(--color-canvas, #F5F7FF)',
            borderColor: state.isFocused ? 'var(--color-brand, #4C6EF5)' : 'var(--color-border, #E2E8F8)',
            boxShadow: 'none',
            fontFamily: 'inherit',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background-color 0.15s ease, border-color 0.15s ease',
            '&:hover': {
                borderColor: 'var(--color-brand, #4C6EF5)',
            },
        }),

        // 2. Le texte de l'option actuellement sélectionnée
        singleValue: (base) => ({
            ...base,
            color: 'var(--color-navy, #1B2A5E)',
            fontWeight: 600,
            fontSize: '14px',
        }),

        // 3. Le texte du placeholder
        placeholder: (base) => ({
            ...base,
            color: '#94A3B8',
            fontWeight: 500,
            fontSize: '14px',
        }),

        // 4. On supprime la barre séparatrice verticale inutile
        indicatorSeparator: () => ({
            display: 'none',
        }),

        // 5. La petite flèche (chevron)
        dropdownIndicator: (base, state) => ({
            ...base,
            color: '#6B7280',
            paddingRight: '6px',
            transition: 'transform 0.2s ease',
            transform: state.selectProps.menuIsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            '&:hover': {
                color: 'var(--color-brand, #4C6EF5)',
            },
        }),

        // 6. Le menu déroulant flottant (Dropdown Menu)
        menu: (base) => ({
            ...base,
            backgroundColor: 'var(--color-surface, #FFFFFF)',
            borderRadius: 'var(--radius-ctrl, 10px)',
            border: '1px solid var(--color-border, #E2E8F8)',
            boxShadow: '0 10px 25px -5px rgba(27, 42, 94, 0.1)',
            overflow: 'hidden',
            zIndex: 50,
            marginTop: '6px',
        }),

        // 7. La liste interne
        menuList: (base) => ({
            ...base,
            padding: '4px',
        }),

        // 8. Chaque élément individuel de la liste
        option: (base, state) => ({
            ...base,
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: state.isSelected ? 700 : 500,
            backgroundColor: state.isSelected
                ? 'var(--color-navy, #1B2A5E)'
                : state.isFocused
                    ? 'rgba(76, 110, 245, 0.08)' // Légère teinte au survol
                    : 'transparent',
            color: state.isSelected ? '#FFFFFF' : 'var(--color-navy, #1B2A5E)',
            cursor: 'pointer',
            padding: '10px 12px',
            transition: 'background-color 0.15s ease',
            '&:active': {
                backgroundColor: 'var(--color-brand, #4C6EF5)',
                color: '#FFFFFF',
            },
        }),
    };
    return (
        <Select
            id={id}
            options={options}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            styles={customStyles}
            isSearchable={true}

        />
    )
}