'use client'
import React, { useState } from 'react'
import { Icon } from './TopBar'

/** NBME Settings dropdown: Resize Text, Color Theme, Interface, Strikeout, Help. */
export default function SettingsMenu({
  zoom,
  onZoom,
  dark,
  onDark,
  showStrikeout,
  onToggleStrikeout,
  onHelp,
  onClose,
  mode = 'nbme',
  onMode,
}) {
  const [submenu, setSubmenu] = useState(null)

  return (
    <div
      className={`nbme-settingsmenu${mode === 'modern' ? ' is-modern' : ''}`}
      role="menu"
      aria-label="Settings"
    >
      <button
        type="button"
        role="menuitem"
        aria-haspopup="true"
        aria-expanded={submenu === 'zoom'}
        onClick={() => setSubmenu(submenu === 'zoom' ? null : 'zoom')}
      >
        <span>Resize Text</span>
        <Icon name="caretRight" size={12} />
      </button>
      {submenu === 'zoom' ? (
        <div className="nbme-submenu">
          {[100, 125, 150, 200].map((z) => (
            <button
              key={z}
              type="button"
              className={zoom === z ? 'active' : ''}
              onClick={() => {
                onZoom(z)
                onClose?.()
              }}
            >
              {z}%
            </button>
          ))}
        </div>
      ) : null}

      {mode === 'nbme' ? (
        <>
          <button
            type="button"
            role="menuitem"
            aria-haspopup="true"
            aria-expanded={submenu === 'theme'}
            onClick={() => setSubmenu(submenu === 'theme' ? null : 'theme')}
          >
            <span>Color Theme</span>
            <Icon name="caretRight" size={12} />
          </button>
          {submenu === 'theme' ? (
            <div className="nbme-submenu">
              <button
                type="button"
                className={!dark ? 'active' : ''}
                onClick={() => {
                  onDark(false)
                  onClose?.()
                }}
              >
                Default
              </button>
              <button
                type="button"
                className={dark ? 'active' : ''}
                onClick={() => {
                  onDark(true)
                  onClose?.()
                }}
              >
                Dark Theme
              </button>
            </div>
          ) : null}
        </>
      ) : null}

      <button
        type="button"
        role="menuitem"
        aria-haspopup="true"
        aria-expanded={submenu === 'interface'}
        onClick={() => setSubmenu(submenu === 'interface' ? null : 'interface')}
      >
        <span>Interface</span>
        <Icon name="caretRight" size={12} />
      </button>
      {submenu === 'interface' ? (
        <div className="nbme-submenu">
          <button
            type="button"
            className={mode === 'modern' ? 'active' : ''}
            onClick={() => {
              onMode?.('modern')
              onClose?.()
            }}
          >
            Modern
          </button>
          <button
            type="button"
            className={mode === 'nbme' ? 'active' : ''}
            onClick={() => {
              onMode?.('nbme')
              onClose?.()
            }}
          >
            NBME
          </button>
        </div>
      ) : null}

      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onToggleStrikeout()
          onClose?.()
        }}
      >
        <span>Show/Hide Strikeout</span>
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onHelp?.()
          onClose?.()
        }}
      >
        <span>Help</span>
      </button>
    </div>
  )
}
