# Herramientas NSIS de DayFlow (amd64 y 386).
# No depende de wails_tools.nsh: Wails regenera ese archivo y no empaqueta 386.

!include "x64.nsh"
!include "WinVer.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"

!ifndef INFO_PROJECTNAME
    !define INFO_PROJECTNAME "dayflow"
!endif
!ifndef INFO_COMPANYNAME
    !define INFO_COMPANYNAME "EMZ Apps"
!endif
!ifndef INFO_PRODUCTNAME
    !define INFO_PRODUCTNAME "DayFlow"
!endif
!ifndef INFO_PRODUCTVERSION
    !define INFO_PRODUCTVERSION "1.3.0"
!endif
!ifndef INFO_COPYRIGHT
    !define INFO_COPYRIGHT "Copyright 2026 alanjmrt94"
!endif
!ifndef PRODUCT_EXECUTABLE
    !define PRODUCT_EXECUTABLE "${INFO_PROJECTNAME}.exe"
!endif
!ifndef UNINST_KEY_NAME
    !define UNINST_KEY_NAME "EMZApps.DayFlow"
!endif
!define UNINST_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${UNINST_KEY_NAME}"

!ifndef REQUEST_EXECUTION_LEVEL
    !define REQUEST_EXECUTION_LEVEL "user"
!endif

RequestExecutionLevel "${REQUEST_EXECUTION_LEVEL}"

!ifdef ARG_DAYFLOW_386_BINARY
    !define DAYFLOW_ARCH "386"
    !define DAYFLOW_REGVIEW 32
    !define DAYFLOW_PROGRAMFILES "$PROGRAMFILES"
!else ifdef ARG_DAYFLOW_AMD64_BINARY
    !define DAYFLOW_ARCH "amd64"
    !define DAYFLOW_REGVIEW 64
    !define DAYFLOW_PROGRAMFILES "$PROGRAMFILES64"
!else ifdef ARG_WAILS_AMD64_BINARY
    !define ARG_DAYFLOW_AMD64_BINARY "${ARG_WAILS_AMD64_BINARY}"
    !define DAYFLOW_ARCH "amd64"
    !define DAYFLOW_REGVIEW 64
    !define DAYFLOW_PROGRAMFILES "$PROGRAMFILES64"
!else
    !error "DayFlow: falta ARG_DAYFLOW_AMD64_BINARY o ARG_DAYFLOW_386_BINARY"
!endif
!define ARCH "${DAYFLOW_ARCH}"

!macro dayflow.checkArchitecture
    !ifndef WAILS_WIN10_REQUIRED
        !define WAILS_WIN10_REQUIRED "This product is only supported on Windows 10 (Server 2016) and later."
    !endif
    !ifndef WAILS_ARCHITECTURE_NOT_SUPPORTED
        !define WAILS_ARCHITECTURE_NOT_SUPPORTED "This product can't be installed on the current Windows architecture. Supports: ${DAYFLOW_ARCH}"
    !endif

    ${If} ${AtLeastWin10}
        !if "${DAYFLOW_ARCH}" == "amd64"
            ${if} ${IsNativeAMD64}
                Goto dayflow_arch_ok
            ${EndIf}
        !else
            # 386: Windows 10+ de 32-bit, o WoW64 / emulación x86.
            Goto dayflow_arch_ok
        !endif

        IfSilent dayflow_arch_silent dayflow_arch_msg
        dayflow_arch_silent:
            SetErrorLevel 65
            Abort
        dayflow_arch_msg:
            MessageBox MB_OK "${WAILS_ARCHITECTURE_NOT_SUPPORTED}"
            Quit
    ${else}
        IfSilent dayflow_win_silent dayflow_win_msg
        dayflow_win_silent:
            SetErrorLevel 64
            Abort
        dayflow_win_msg:
            MessageBox MB_OK "${WAILS_WIN10_REQUIRED}"
            Quit
    ${EndIf}

    dayflow_arch_ok:
!macroend

!macro dayflow.files
    !ifdef ARG_DAYFLOW_386_BINARY
        File "/oname=${PRODUCT_EXECUTABLE}" "${ARG_DAYFLOW_386_BINARY}"
    !else
        File "/oname=${PRODUCT_EXECUTABLE}" "${ARG_DAYFLOW_AMD64_BINARY}"
    !endif
!macroend

# Detecta WebView2 por registro (64/32, máquina/usuario) y por carpeta del runtime.
# El bootstrapper oficial, si corre, descarga e instala: eso es lo que más demora.
!macro dayflow.webview2runtime
    !ifndef WAILS_INSTALL_WEBVIEW_DETAILPRINT
        !define WAILS_INSTALL_WEBVIEW_DETAILPRINT "Installing: WebView2 Runtime"
    !endif

    ${GetParameters} $R9
    ClearErrors
    ${GetOptions} $R9 "/SkipWebView2" $0
    ${IfNot} ${Errors}
        DetailPrint "WebView2: omitido (/SkipWebView2)"
        Goto dayflow_wv_ok
    ${EndIf}

    StrCpy $0 ""
    SetRegView 64
    ReadRegStr $0 HKLM "SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
    ${If} $0 != ""
        Goto dayflow_wv_present
    ${EndIf}
    ReadRegStr $0 HKLM "SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
    ${If} $0 != ""
        Goto dayflow_wv_present
    ${EndIf}
    ReadRegStr $0 HKCU "Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
    ${If} $0 != ""
        Goto dayflow_wv_present
    ${EndIf}

    SetRegView 32
    ReadRegStr $0 HKLM "SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
    ${If} $0 != ""
        Goto dayflow_wv_present
    ${EndIf}
    ReadRegStr $0 HKCU "Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
    ${If} $0 != ""
        Goto dayflow_wv_present
    ${EndIf}

    IfFileExists "$PROGRAMFILES32\Microsoft\EdgeWebView\Application" dayflow_wv_present
    IfFileExists "$PROGRAMFILES64\Microsoft\EdgeWebView\Application" dayflow_wv_present
    IfFileExists "$LOCALAPPDATA\Microsoft\EdgeWebView\Application" dayflow_wv_present

    SetDetailsPrint both
    DetailPrint "${WAILS_INSTALL_WEBVIEW_DETAILPRINT}"
    DetailPrint "WebView2: no está instalado; el bootstrapper puede tardar (descarga + setup)."
    SetDetailsPrint listonly

    InitPluginsDir
    CreateDirectory "$pluginsdir\webview2bootstrapper"
    SetOutPath "$pluginsdir\webview2bootstrapper"
    File "tmp\MicrosoftEdgeWebview2Setup.exe"
    ExecWait '"$pluginsdir\webview2bootstrapper\MicrosoftEdgeWebview2Setup.exe" /silent /install'

    SetDetailsPrint both
    Goto dayflow_wv_ok

    dayflow_wv_present:
        DetailPrint "WebView2: ya instalado, se omite el bootstrapper."
    dayflow_wv_ok:
        SetRegView ${DAYFLOW_REGVIEW}
!macroend

!macro dayflow.associateFiles
!macroend

!macro dayflow.unassociateFiles
!macroend

!macro dayflow.associateCustomProtocols
!macroend

!macro dayflow.unassociateCustomProtocols
!macroend
