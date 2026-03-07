import streamlit as st
from langchain_openai import OpenAI

st.title('🦜🔗 Quickstart App')

# Sidebar for OpenAI API Key
#openai_api_key = st.sidebar.text_input('OpenAI API Key')
openai_api_key = st.secrets["openai_api_key"]
def generate_response(input_text):
    # Initialize LLM
    llm = OpenAI(temperature=0.7, openai_api_key=openai_api_key)
    
    # Use llm.generate() instead of llm()
    result = llm.generate([input_text])  # must pass a list
    # Extract the text from the first generation
    response_text = result.generations[0][0].text
    st.info(response_text)

# Streamlit form
with st.form('my_form'):
    text = st.text_area('Enter text:', '...')
    submitted = st.form_submit_button('Submit')
    
    if not openai_api_key.startswith('sk-'):
        st.warning('Please enter your OpenAI API key!', icon='⚠')
    
    if submitted and openai_api_key.startswith('sk-'):
        generate_response(text)