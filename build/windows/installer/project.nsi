Unicode true

####
## Plantilla NSIS de DayFlow.
## Producto y arquitectura: dayflow.nsh (amd64 y 386). wails_tools.nsh lo regenera Wails.
## El instalador arranca sin admin: por defecto instala solo para el usuario.
## Program Files pide elevación en ese momento.
####
## !define INFO_PROJECTNAME    "MyProject" # Default "{{.Name}}"
## !define INFO_COMPANYNAME    "MyCompany" # Default "{{.Info.CompanyName}}"
## !define INFO_PRODUCTNAME    "MyProduct" # Default "{{.Info.ProductName}}"
## !define INFO_PRODUCTVERSION "1.0.0"     # Default "{{.Info.ProductVersion}}"
## !define INFO_COPYRIGHT      "Copyright" # Default "{{.Info.Copyright}}"
###
## !define PRODUCT_EXECUTABLE  "Application.exe"      # Default "${INFO_PROJECTNAME}.exe"
## !define UNINST_KEY_NAME     "UninstKeyInRegistry"  # Default "${INFO_COMPANYNAME}${INFO_PRODUCTNAME}"
####
## !define REQUEST_EXECUTION_LEVEL "user"
####

# Sin admin al abrir; la instalación de sistema se eleva si hace falta.
!define REQUEST_EXECUTION_LEVEL "user"
!define UNINST_KEY_NAME "EMZApps.DayFlow"

!include "dayflow.nsh"
!include "nsDialogs.nsh"
!include "LogicLib.nsh"

# The version information for this two must consist of 4 parts
VIProductVersion "${INFO_PRODUCTVERSION}.0"
VIFileVersion    "${INFO_PRODUCTVERSION}.0"

VIAddVersionKey "CompanyName"     "${INFO_COMPANYNAME}"
VIAddVersionKey "FileDescription" "${INFO_PRODUCTNAME} Installer"
VIAddVersionKey "ProductVersion"  "${INFO_PRODUCTVERSION}"
VIAddVersionKey "FileVersion"     "${INFO_PRODUCTVERSION}"
VIAddVersionKey "LegalCopyright"  "${INFO_COPYRIGHT}"
VIAddVersionKey "ProductName"     "${INFO_PRODUCTNAME}"

# Enable HiDPI support. https://nsis.sourceforge.io/Reference/ManifestDPIAware
ManifestDPIAware true

!include "MUI.nsh"

!define MUI_ICON "..\icon.ico"
!define MUI_UNICON "..\icon.ico"
!define MUI_FINISHPAGE_NOAUTOCLOSE
!define MUI_ABORTWARNING

!define MUI_LANGDLL_REGISTRY_ROOT "HKCU"
!define MUI_LANGDLL_REGISTRY_KEY "Software\EMZ Apps\DayFlow"
!define MUI_LANGDLL_REGISTRY_VALUENAME "Installer Language"
!define MUI_LANGDLL_ALLLANGUAGES

Var InstallAllUsers
Var InstallModeRadioUser
Var InstallModeRadioAll
Var IsElevated

!insertmacro MUI_PAGE_WELCOME
Page custom ShowInstallMode LeaveInstallMode
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "Spanish"
!insertmacro MUI_LANGUAGE "English"

LangString InstallModeTitle ${LANG_SPANISH} "Tipo de instalación"
LangString InstallModeTitle ${LANG_ENGLISH} "Installation type"
LangString InstallModeSubtitle ${LANG_SPANISH} "Elegí si DayFlow queda solo en tu usuario o para todo el sistema."
LangString InstallModeSubtitle ${LANG_ENGLISH} "Choose whether DayFlow is installed just for you or for everyone on this PC."
LangString InstallModeIntro ${LANG_SPANISH} "La instalación local no pide administrador. Program Files sí, porque es para todos los usuarios."
LangString InstallModeIntro ${LANG_ENGLISH} "A local install does not need administrator rights. Program Files does, because it is for every user."
LangString InstallModeUser ${LANG_SPANISH} "Instalar solo para este usuario"
LangString InstallModeUser ${LANG_ENGLISH} "Install just for this user"
LangString InstallModeAll ${LANG_SPANISH} "Instalar para todos los usuarios (Program Files)"
LangString InstallModeAll ${LANG_ENGLISH} "Install for all users (Program Files)"
LangString NeedAdmin ${LANG_SPANISH} "Para instalar DayFlow en Program Files hace falta permiso de administrador. Windows va a pedirlo ahora."
LangString NeedAdmin ${LANG_ENGLISH} "Installing DayFlow in Program Files needs administrator permission. Windows will ask for it now."
LangString NeedAdminUninstall ${LANG_SPANISH} "Para desinstalar DayFlow de Program Files hace falta permiso de administrador."
LangString NeedAdminUninstall ${LANG_ENGLISH} "Uninstalling DayFlow from Program Files needs administrator permission."
LangString ElevationCancelled ${LANG_SPANISH} "No se pudo obtener permiso de administrador. Podés volver a intentar o instalar solo para este usuario."
LangString ElevationCancelled ${LANG_ENGLISH} "Administrator permission was not granted. You can try again or install just for this user."

Name "${INFO_PRODUCTNAME}"
OutFile "..\..\bin\${INFO_PROJECTNAME}-${ARCH}-installer.exe"
InstallDir "$LOCALAPPDATA\Programs\${INFO_PRODUCTNAME}"
ShowInstDetails show

Function IsProcessElevated
  System::Call 'shell32::IsUserAnAdmin() i .r0'
  StrCpy $IsElevated $0
FunctionEnd

Function ApplyInstallMode
  ${If} $InstallAllUsers == "1"
    SetShellVarContext all
    StrCpy $INSTDIR "${DAYFLOW_PROGRAMFILES}\${INFO_COMPANYNAME}\${INFO_PRODUCTNAME}"
  ${Else}
    SetShellVarContext current
    StrCpy $INSTDIR "$LOCALAPPDATA\Programs\${INFO_PRODUCTNAME}"
  ${EndIf}
FunctionEnd

Function RelaunchElevated
  ExecShell "runas" "$EXEPATH" "/AllUsers /LANG=$LANGUAGE"
  ${If} ${Errors}
    MessageBox MB_OK|MB_ICONEXCLAMATION "$(ElevationCancelled)"
    Abort
  ${EndIf}
  Quit
FunctionEnd

Function .onInit
  !insertmacro dayflow.checkArchitecture
  !insertmacro MUI_LANGDLL_DISPLAY

  StrCpy $InstallAllUsers "0"
  ${GetParameters} $R9
  ClearErrors
  ${GetOptions} $R9 "/AllUsers" $0
  ${IfNot} ${Errors}
    StrCpy $InstallAllUsers "1"
  ${EndIf}

  ${If} $InstallAllUsers == "1"
    Call IsProcessElevated
    ${If} $IsElevated != "1"
      MessageBox MB_OK|MB_ICONINFORMATION "$(NeedAdmin)"
      Call RelaunchElevated
    ${EndIf}
  ${EndIf}

  Call ApplyInstallMode
FunctionEnd

Function ShowInstallMode
  ${GetParameters} $R9
  ClearErrors
  ${GetOptions} $R9 "/AllUsers" $0
  ${IfNot} ${Errors}
    Abort
  ${EndIf}

  !insertmacro MUI_HEADER_TEXT "$(InstallModeTitle)" "$(InstallModeSubtitle)"

  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}

  ${NSD_CreateLabel} 0 0 100% 36u "$(InstallModeIntro)"
  Pop $1

  ${NSD_CreateRadioButton} 10u 46u 100% 12u "$(InstallModeUser)"
  Pop $InstallModeRadioUser

  ${NSD_CreateRadioButton} 10u 66u 100% 12u "$(InstallModeAll)"
  Pop $InstallModeRadioAll

  ${If} $InstallAllUsers == "1"
    ${NSD_Check} $InstallModeRadioAll
  ${Else}
    ${NSD_Check} $InstallModeRadioUser
  ${EndIf}

  nsDialogs::Show
FunctionEnd

Function LeaveInstallMode
  ${NSD_GetState} $InstallModeRadioAll $0
  ${If} $0 == ${BST_CHECKED}
    StrCpy $InstallAllUsers "1"
    Call IsProcessElevated
    ${If} $IsElevated != "1"
      MessageBox MB_OK|MB_ICONINFORMATION "$(NeedAdmin)"
      Call RelaunchElevated
    ${EndIf}
  ${Else}
    StrCpy $InstallAllUsers "0"
  ${EndIf}

  Call ApplyInstallMode
FunctionEnd

Function WriteDayFlowUninstaller
  WriteUninstaller "$INSTDIR\uninstall.exe"

  SetRegView ${DAYFLOW_REGVIEW}
  ${If} $InstallAllUsers == "1"
    WriteRegStr HKLM "${UNINST_KEY}" "Publisher" "${INFO_COMPANYNAME}"
    WriteRegStr HKLM "${UNINST_KEY}" "DisplayName" "${INFO_PRODUCTNAME}"
    WriteRegStr HKLM "${UNINST_KEY}" "DisplayVersion" "${INFO_PRODUCTVERSION}"
    WriteRegStr HKLM "${UNINST_KEY}" "DisplayIcon" "$INSTDIR\${PRODUCT_EXECUTABLE}"
    WriteRegStr HKLM "${UNINST_KEY}" "UninstallString" "$\"$INSTDIR\uninstall.exe$\""
    WriteRegStr HKLM "${UNINST_KEY}" "QuietUninstallString" "$\"$INSTDIR\uninstall.exe$\" /S"
    WriteRegStr HKLM "${UNINST_KEY}" "InstallLocation" "$INSTDIR"
  ${Else}
    WriteRegStr HKCU "${UNINST_KEY}" "Publisher" "${INFO_COMPANYNAME}"
    WriteRegStr HKCU "${UNINST_KEY}" "DisplayName" "${INFO_PRODUCTNAME}"
    WriteRegStr HKCU "${UNINST_KEY}" "DisplayVersion" "${INFO_PRODUCTVERSION}"
    WriteRegStr HKCU "${UNINST_KEY}" "DisplayIcon" "$INSTDIR\${PRODUCT_EXECUTABLE}"
    WriteRegStr HKCU "${UNINST_KEY}" "UninstallString" "$\"$INSTDIR\uninstall.exe$\""
    WriteRegStr HKCU "${UNINST_KEY}" "QuietUninstallString" "$\"$INSTDIR\uninstall.exe$\" /S"
    WriteRegStr HKCU "${UNINST_KEY}" "InstallLocation" "$INSTDIR"
  ${EndIf}

  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  ${If} $InstallAllUsers == "1"
    WriteRegDWORD HKLM "${UNINST_KEY}" "EstimatedSize" "$0"
  ${Else}
    WriteRegDWORD HKCU "${UNINST_KEY}" "EstimatedSize" "$0"
  ${EndIf}
FunctionEnd

Function un.onInit
  !insertmacro MUI_UNGETLANGUAGE

  StrCpy $InstallAllUsers "0"
  SetRegView ${DAYFLOW_REGVIEW}
  ReadRegStr $0 HKLM "${UNINST_KEY}" "DisplayName"
  ${If} $0 != ""
    StrCpy $InstallAllUsers "1"
  ${EndIf}

  ${If} $InstallAllUsers == "1"
    Call un.IsProcessElevated
    ${If} $IsElevated != "1"
      MessageBox MB_OK|MB_ICONINFORMATION "$(NeedAdminUninstall)"
      Call un.RelaunchElevated
    ${EndIf}
    SetShellVarContext all
  ${Else}
    SetShellVarContext current
  ${EndIf}
FunctionEnd

Function un.IsProcessElevated
  System::Call 'shell32::IsUserAnAdmin() i .r0'
  StrCpy $IsElevated $0
FunctionEnd

Function un.RelaunchElevated
  ExecShell "runas" "$EXEPATH" "/LANG=$LANGUAGE"
  ${If} ${Errors}
    MessageBox MB_OK|MB_ICONEXCLAMATION "$(ElevationCancelled)"
    Abort
  ${EndIf}
  Quit
FunctionEnd

Section
  Call ApplyInstallMode

  !insertmacro dayflow.webview2runtime

  SetOutPath $INSTDIR

  !insertmacro dayflow.files

  CreateShortcut "$SMPROGRAMS\${INFO_PRODUCTNAME}.lnk" "$INSTDIR\${PRODUCT_EXECUTABLE}"
  CreateShortCut "$DESKTOP\${INFO_PRODUCTNAME}.lnk" "$INSTDIR\${PRODUCT_EXECUTABLE}"

  !insertmacro dayflow.associateFiles
  !insertmacro dayflow.associateCustomProtocols

  Call WriteDayFlowUninstaller
SectionEnd

Section "uninstall"
  ${If} $InstallAllUsers == "1"
    SetShellVarContext all
  ${Else}
    SetShellVarContext current
  ${EndIf}

  # No borrar ~/.config/dayflow: son los datos de la pizarra.
  RMDir /r $INSTDIR

  Delete "$SMPROGRAMS\${INFO_PRODUCTNAME}.lnk"
  Delete "$DESKTOP\${INFO_PRODUCTNAME}.lnk"

  !insertmacro dayflow.unassociateFiles
  !insertmacro dayflow.unassociateCustomProtocols

  Delete "$INSTDIR\uninstall.exe"

  SetRegView ${DAYFLOW_REGVIEW}
  ${If} $InstallAllUsers == "1"
    DeleteRegKey HKLM "${UNINST_KEY}"
  ${Else}
    DeleteRegKey HKCU "${UNINST_KEY}"
  ${EndIf}
SectionEnd
