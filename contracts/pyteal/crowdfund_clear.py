from pyteal import *

def clear_program():
    return Approve()

if __name__ == "__main__":
    print(compileTeal(clear_program(), mode=Mode.Application, version=8))
