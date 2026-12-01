// Shared simulation only. Views own markup; this service owns state and listeners.
export function connectSimulatedRsvp({form,input,select,choices=[],status,state,onSubmit}) {
  input.value=state.name;
  if(select)select.value=state.attending;
  for(const choice of choices)choice.checked=choice.value===state.attending;
  const message='Simulación registrada en memoria; ningún dato fue enviado.';
  if(state.submitted)status.textContent=message;
  const change=()=>{state.name=input.value;state.attending=select?select.value:choices.find(choice=>choice.checked)?.value||state.attending;};
  const send=event=>{event.preventDefault();change();state.submitted=true;status.textContent=message;onSubmit?.({...state});};
  input.addEventListener('input',change);select?.addEventListener('change',change);for(const choice of choices)choice.addEventListener('change',change);form.addEventListener('submit',send);
  let disposed=false;
  return ()=>{if(disposed)return;disposed=true;input.removeEventListener('input',change);select?.removeEventListener('change',change);for(const choice of choices)choice.removeEventListener('change',change);form.removeEventListener('submit',send);};
}
