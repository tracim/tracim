import React from 'react'
import { connect } from 'react-redux'
import { translate } from 'react-i18next'
import PropTypes from 'prop-types'

import {
  getLoggedUserCalendar,
  getWorkspaceDetail
} from '../action-creator.async.js'
import {
  newFlashMessage,
  removeWorkspaceLoaded,
  setWorkspaceAgendaUrl,
  setWorkspaceDetail,
  setWorkspaceLoaded,
  setUserRoleList
} from '../action-creator.sync.js'
import { FETCH_CONFIG } from '../util/helper.js'
import {
  getSpaceUserRoleList,
  handleFetchResult,
  PAGE,
  Loading
} from 'tracim_frontend_lib'

class WorkspacePage extends React.Component {
  constructor (props) {
    super(props)

    this.state = {
      previousLocation: ''
    }

    this.updateCurrentWorkspace()
  }

  async updateCurrentWorkspace () {
    const { props } = this

    const currentWorkspaceId = props.currentWorkspace.id
    const workspaceToLoadId = props.workspaceId
    if (currentWorkspaceId !== workspaceToLoadId) {
      props.dispatch(removeWorkspaceLoaded())
    }

    const requestUserRoleList = handleFetchResult(await getSpaceUserRoleList(FETCH_CONFIG.apiUrl, props.workspaceId))
    const requestWorkspaceDetail = props.dispatch(getWorkspaceDetail(props.workspaceId))

    const [responseUserRoleList, responseWorkspaceDetail] = await Promise.all([
      requestUserRoleList, requestWorkspaceDetail
    ])

    if (responseUserRoleList.apiResponse.status === 200 && responseWorkspaceDetail.status === 200) {
      props.dispatch(setWorkspaceDetail(responseWorkspaceDetail.json))
      props.dispatch(setUserRoleList(responseUserRoleList.body))

      // WARNING - PGO - 2026-03-26 - some screens like Workspace settings / information needs the current agenda URL
      // as loading calendar info is async, we need to wait to be able to call setWorkspaceLoaded()
      const calendarPromise =
        (props.appList.some(a => a.slug === 'agenda') && responseWorkspaceDetail.json.agenda_enabled)
          ? this.loadCalendarDetail()
          : Promise.resolve()
      calendarPromise.then(() => { props.dispatch(setWorkspaceLoaded()) })

      // INFO - A.L - 2026-12-01 - The redirection must occurs on the root level, not on a sub-directory.
      if (props.history.location.pathname === `/ui/workspaces/${responseWorkspaceDetail.json.workspace_id}`) {
        props.history.replace(
          PAGE.WORKSPACE.HOME_REDIRECT(responseWorkspaceDetail.json.workspace_id, responseWorkspaceDetail.json.default_screen)
        )
      }
    } else {
      switch (responseUserRoleList.apiResponse.status) {
        case 200: break
        case 400: break
        default: props.dispatch(newFlashMessage(`${props.t('An error has happened while getting')} ${props.t('member list')}`, 'warning')); break
      }
      switch (responseWorkspaceDetail.status) {
        case 200: break
        case 400:
          props.history.push(PAGE.HOME)
          props.dispatch(newFlashMessage(props.t('Unknown space')))
          break
        default: props.dispatch(newFlashMessage(`${props.t('An error has happened while getting')} ${props.t('space detail')}`, 'warning')); break
      }
    }
  }

  async loadCalendarDetail () {
    const { props } = this

    const fetchCalendar = await props.dispatch(getLoggedUserCalendar())
    switch (fetchCalendar.status) {
      case 200: {
        const currentWorkspaceId = parseInt(props.workspaceId)
        const currentWorkspaceAgendaUrl = (fetchCalendar.json.find(a => a.workspace_id === currentWorkspaceId) || { agenda_url: '' }).agenda_url
        this.props.dispatch(setWorkspaceAgendaUrl(currentWorkspaceAgendaUrl))
        break
      }
      default: props.dispatch(newFlashMessage(`${props.t('An error has happened while getting')} ${props.t('agenda details')}`, 'warning')); break
    }
  }

  componentDidUpdate (prevProps) {
    const { props, state } = this
    const newWorkspaceId = Number(props.workspaceId)
    const oldWorkspaceId = Number(prevProps.workspaceId)
    const currentLocation = props.history.location.pathname
    if (
      newWorkspaceId !== oldWorkspaceId ||
      prevProps.appList.length !== props.appList.length ||
      prevProps.contentType.length !== props.contentType.length ||
      state.previousLocation !== currentLocation
    ) {
      this.setState(
        { previousLocation: currentLocation },
        () => {
          this.updateCurrentWorkspace()
        })
    }
  }

  render = () => {
    const { props } = this
    return props.currentWorkspace.workspaceLoaded &&
      props.appList.length > 0 &&
      props.contentType.length > 0 &&
      Number(props.workspaceId) === Number(props.currentWorkspace.id)
      ? this.props.children
      : <div className='spacePage__loader'><Loading /></div>
  }
}

WorkspacePage.propTypes = {
  history: PropTypes.object.isRequired
}

const mapStateToProps = ({ appList, contentType, currentWorkspace }) => ({ appList, contentType, currentWorkspace })
export default connect(mapStateToProps)(translate()(WorkspacePage))
